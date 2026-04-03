import { Component, Inject, PLATFORM_ID, signal, ViewChild, WritableSignal } from '@angular/core';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import { GetLeadResponseModel } from '../../../core/models/lead/lead-model';
import { ActivatedRoute, Router } from '@angular/router';
import { LeadService } from '../../../core/services/api/lead.service';
import { ErrorService } from '../../../core/services/error.service';
import { forkJoin, Subscription } from 'rxjs';
import { Tag } from '../../../shared/components/data-display/tag/tag';
import {
	LeadSourceDescription,
	LeadStatus,
	LeadStatusColorMapping,
	LeadStatusDescription,
} from '../../../core/models/lead/enum';
import { FormInputType, SortOrder, TableColumnType, TagColor } from '../../../core/models/ui/enum';
import { isPlatformBrowser } from '@angular/common';
import { Country, State } from 'country-state-city';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { PopupService } from '../../../shared/services/popup.service';
import { EditLead } from '../edit-lead/edit-lead';
import { DeleteLead } from '../delete-lead/delete-lead';
import { TableHeader } from '../../../core/models/ui/table';
import {
	QuotationStatusColorMapping,
	QuotationStatusDescription,
} from '../../../core/models/project/enum';
import { Table } from '../../../shared/components/data-display/table/table';
import { Tab } from '../../../shared/components/layout/tab/tab';
import { CommunicationService } from '../../../core/services/communication.service';
import { LeadActivity } from '../lead-activity/lead-activity';
import { FileExplorer } from '../../../shared/components/file-management/file-explorer/file-explorer';
import { AddLeadActivity } from '../add-lead-activity/add-lead-activity';
import { AddPhoto } from '../../../shared/components/file-management/add-photo/add-photo';
import { AddDocument } from '../../../shared/components/file-management/add-document/add-document';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { FormControl } from '@angular/forms';
import { ListingModel } from '../../../core/models/base.model';
import { ProjectService } from '../../../core/services/api/project.service';
import {
	GetQuotationListingResponseModel,
	GetQuotationsListingRequestModel,
} from '../../../core/models/project/project-model';
import { FileExplorerSwitch } from '../../../shared/components/file-management/file-explorer-switch/file-explorer-switch';
import { AttachmentContentCategory, AttachmentModule } from '../../../core/models/attachment/enum';
import { CreateFolder } from '../../../shared/components/file-management/create-folder/create-folder';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { MetaDataDetails } from '../../../core/models/ui/meta-data';
import { MetaData } from '../../../shared/components/data-display/meta-data/meta-data';
import { ConfirmProject } from '../confirm-project/confirm-project';

@Component({
	selector: 'app-lead-details',
	imports: [
		Breadcrumb,
		Tag,
		Button,
		Table,
		Tab,
		LeadActivity,
		FileExplorer,
		FormInput,
		FileExplorerSwitch,
		MetaData,
	],
	templateUrl: './lead-details.html',
	styleUrl: './lead-details.scss',
})
export class LeadDetails {
	// ==================== ViewChild ====================
	@ViewChild('leadActivityComponent') leadActivityComponent: LeadActivity;
	@ViewChild('photoExplorer') photoExplorer: FileExplorer;
	@ViewChild('fileExplorer') fileExplorer: FileExplorer;

	// ==================== Route & State ====================
	protected activeMenuItem = 'Lead & Quotation';
	leadId: string;

	// ==================== Form ====================
	photoSearchTerm: FormControl = new FormControl('');
	fileSearchTerm: FormControl = new FormControl('');

	// ==================== Subscriptions ====================
	routeSubscription: Subscription;
	dataSubscription: Subscription;

	// ==================== Data & State ====================
	data: WritableSignal<GetLeadResponseModel> = signal({} as GetLeadResponseModel);
	quotations: GetQuotationListingResponseModel[] = [];
	metaData: MetaDataDetails[] = [];

	// ==================== UI State ====================
	tabNames: string[] = ['Lead Activity', 'Photo Gallery', 'Files'];
	selectedTab: WritableSignal<number> = signal(0);
	showLeadActivityFilter: WritableSignal<boolean> = signal(false);
	photoView: 'grid' | 'list' = 'grid';
	fileView: 'grid' | 'list' = 'grid';

	// ==================== Breadcrumbs ====================
	breadcrumbItems: BreadcrumbItemModel[] = [];

	// ==================== Table State ====================
	quotationCurrentPage: WritableSignal<number> = signal(1);
	quotationTotalItems: WritableSignal<number> = signal(0);
	quotationItemsPerPage: WritableSignal<number> = signal(15);
	quotationSortBy: WritableSignal<string> = signal('QuotationCode');
	quotationIsOrderDesc: WritableSignal<boolean> = signal(false);
	quotationHeaders: TableHeader[] = [];
	onQuotationRowClick = (item: GetQuotationListingResponseModel) => {};

	// ==================== Reassigned Variables ====================
	LeadStatusDescription = LeadStatusDescription;
	LeadSourceDescription = LeadSourceDescription;
	AttachmentModule = AttachmentModule;
	AttachmentContentCategory = AttachmentContentCategory;
	FormInputType = FormInputType;

	// ==================== Lifecycle ====================
	constructor(
		private route: ActivatedRoute,
		private leadService: LeadService,
		private errorService: ErrorService,
		private popupService: PopupService,
		private router: Router,
		private communicationService: CommunicationService,
		private projectService: ProjectService,
		@Inject(PLATFORM_ID) private platformId: Object
	) {}

	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.activeMenuItem);

		if (isPlatformBrowser(this.platformId)) {
			this.routeSubscription = this.route.paramMap.subscribe((params) => {
				this.leadId = params.get('id');
				this.fetchData();
				this.setupTableHeaders();
			});
		}
	}

	ngOnDestroy() {
		this.routeSubscription?.unsubscribe();
		this.dataSubscription?.unsubscribe();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		if (!this.leadId) return;

		this.dataSubscription?.unsubscribe();

		const quotationModel: GetQuotationsListingRequestModel = {
			leadId: this.leadId,
			createdFrom: null,
			createdTo: null,
			status: null,
			currentPage: this.quotationCurrentPage(),
			skip: (this.quotationCurrentPage() - 1) * this.quotationItemsPerPage(),
			take: this.quotationItemsPerPage(),
			orderBy: this.quotationSortBy(),
			isOrderByDesc: this.quotationIsOrderDesc(),
		};

		const apiCalls = [
			this.leadService.getLeadById(this.leadId),
			this.projectService.getQuotations(quotationModel),
		];

		this.dataSubscription = forkJoin(apiCalls).subscribe({
			next: ([lead, quotations]) => {
				this.data.set(lead as GetLeadResponseModel);
				this.quotationTotalItems.set(
					(quotations as ListingModel<GetQuotationListingResponseModel>).totalCount
				);
				this.quotationCurrentPage.set(
					(quotations as ListingModel<GetQuotationListingResponseModel>).pageIndex
				);
				this.quotationItemsPerPage.set(
					(quotations as ListingModel<GetQuotationListingResponseModel>).take
				);
				this.quotations = (quotations as ListingModel<GetQuotationListingResponseModel>).data;

				this.setupBreadcrumb();

				this.metaData = [
					{
						label: 'Identity Card Number',
						value: this.data().client.ic,
						type: TableColumnType.default,
					},
					{
						label: 'Contact Number',
						value: this.data().client.phoneNumber,
						type: TableColumnType.default,
					},
					{
						label: 'Email Address',
						value: this.data().client.email,
						type: TableColumnType.default,
					},
					{ label: 'Budget (MYR)', value: this.data().budget, type: TableColumnType.currency },
					{
						label: 'Lead Source',
						value: this.data().source,
						type: TableColumnType.enum,
						enumDescription: LeadSourceDescription,
					},
					{
						label: 'Property Name',
						value: this.data().property.propertyName,
						type: TableColumnType.default,
					},
					{ label: 'Address', value: this.getAddress(), type: TableColumnType.default },
					{ label: 'Remarks', value: this.data().remark, type: TableColumnType.default },
				];
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== UI Helpers ====================
	getAddress() {
		if (!this.data() || !this.data().property) return null;

		const addressParts = [
			this.data().property.address,
			this.data().property.postCode,
			this.data().property.city,
			State.getStateByCodeAndCountry(this.data().property.state, this.data().property.country)
				?.name,
			Country.getCountryByCode(this.data().property.country)?.name,
		].filter((part) => part && part.trim() !== '');

		return addressParts.join(', ');
	}

	getLeadStatusTagColor(status: LeadStatus): TagColor {
		return (
			LeadStatusColorMapping.find((mapping) => mapping.label === LeadStatusDescription[status])
				?.color || TagColor.grey
		);
	}

	// ==================== Popup Handlers ====================
	openEditPopup() {
		const popup = this.popupService.openCustom(EditLead);
		popup.componentInstance.leadId = this.leadId;
		popup.result.then((result) => {
			if (result === 'delete') {
				this.openDeletePopup();
			} else if (result) {
				this.fetchData();
			}
		});
	}

	openDeletePopup() {
		const popup = this.popupService.openCustom(DeleteLead);
		popup.componentInstance.leadId = this.leadId;
		popup.result.then((result) => {
			if (result) {
				this.router.navigate(['/leads-quotations']);
			}
		});
	}

	openConfirmPopup() {
		const popup = this.popupService.openCustom(ConfirmProject);
		popup.componentInstance.quotationList = this.quotations;
		popup.result.then((result) => {
			if (result) {
				this.router.navigate(['/projects', result]);
			}
		});
	}

	// ==================== Action Handlers ====================
	redirectToAddQuotationPage() {
		if (!this.leadId) return;

		this.router.navigate([`/leads-quotations/${this.leadId}/add-quotation`]);
	}

	onQuotationPageSizeChange(newPageSize: number) {
		this.quotationItemsPerPage.set(newPageSize);
		this.quotationCurrentPage.set(1);
		this.fetchData();
	}

	onQuotationPageChange(newPage: number) {
		this.quotationCurrentPage.set(newPage);
		this.fetchData();
	}

	onQuotationSortChange(header: TableHeader) {
		if (header.sortProperty === this.quotationSortBy()) {
			this.quotationIsOrderDesc.set(header.sortOrder === SortOrder.asc ? false : true);
		} else {
			this.quotationSortBy.set(header.sortProperty || header.key);
			this.quotationIsOrderDesc.set(false);
		}

		this.fetchData();
	}

	toggleFilter() {
		if (this.selectedTab() === 0) {
			this.showLeadActivityFilter.set(!this.showLeadActivityFilter());
		}
	}

	openCreatePopup() {
		if (this.selectedTab() === 0) {
			const popup = this.popupService.openCustom(AddLeadActivity);
			popup.componentInstance.leadId = this.leadId;
			popup.result.then((result: any) => {
				if (result) {
					this.leadActivityComponent.fetchData();
				}
			});
		} else if (this.selectedTab() === 1) {
			const popup = this.popupService.openCustom(AddPhoto);
			popup.componentInstance.referenceId = this.leadId;
			popup.componentInstance.module = AttachmentModule.Lead;
			popup.componentInstance.parentFolderId = this.photoExplorer.folderId;
			popup.componentInstance.multipleFiles = true;
			popup.result.then((result: any) => {
				if (result) {
					this.photoExplorer.fetchData();
				}
			});
		} else if (this.selectedTab() === 2) {
			const popup = this.popupService.openCustom(AddDocument);
			popup.componentInstance.referenceId = this.leadId;
			popup.componentInstance.module = AttachmentModule.Lead;
			popup.componentInstance.parentFolderId = this.fileExplorer.folderId;
			popup.componentInstance.multipleFiles = true;
			popup.result.then((result: any) => {
				if (result) {
					this.fileExplorer.fetchData();
				}
			});
		}
	}

	openCreateFolderPopup() {
		if (this.selectedTab() === 1) {
			const popup = this.popupService.openCustom(CreateFolder);
			popup.componentInstance.referenceId = this.leadId;
			popup.componentInstance.module = AttachmentModule.Lead;
			popup.componentInstance.parentFolderId = this.photoExplorer.folderId;
			popup.componentInstance.contentCategory = AttachmentContentCategory.Photos;
			popup.result.then((result: any) => {
				if (result) {
					this.photoExplorer.fetchData();
				}
			});
		} else if (this.selectedTab() === 2) {
			const popup = this.popupService.openCustom(CreateFolder);
			popup.componentInstance.referenceId = this.leadId;
			popup.componentInstance.module = AttachmentModule.Lead;
			popup.componentInstance.parentFolderId = this.fileExplorer.folderId;
			popup.componentInstance.contentCategory = AttachmentContentCategory.Documents;
			popup.result.then((result: any) => {
				if (result) {
					this.fileExplorer.fetchData();
				}
			});
		}
	}

	exportQuotation() {
		if (!this.leadId) return;

		const model: GetQuotationsListingRequestModel = {
			leadId: this.leadId,
			createdFrom: null,
			createdTo: null,
			status: null,
			currentPage: this.quotationCurrentPage(),
			skip: (this.quotationCurrentPage() - 1) * this.quotationItemsPerPage(),
			take: this.quotationItemsPerPage(),
			orderBy: this.quotationSortBy(),
			isOrderByDesc: this.quotationIsOrderDesc(),
		};

		this.projectService.exportQuotations(model).subscribe({
			next: (response) => {
				const blob = new Blob([response], {
					type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
				});
				const url = window.URL.createObjectURL(blob);
				const a = document.createElement('a');
				a.href = url;
				a.download = `quotations_lead_${this.leadId}.xlsx`;
				a.click();
				window.URL.revokeObjectURL(url);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	switchView(view: 'grid' | 'list') {
		if (this.selectedTab() === 1) {
			this.photoView = view;
		} else if (this.selectedTab() === 2) {
			this.fileView = view;
		}
	}

	exportQuotations() {
		const quotationModel: GetQuotationsListingRequestModel = {
			leadId: this.leadId,
			createdFrom: null,
			createdTo: null,
			status: null,
			currentPage: this.quotationCurrentPage(),
			skip: (this.quotationCurrentPage() - 1) * this.quotationItemsPerPage(),
			take: this.quotationItemsPerPage(),
			orderBy: this.quotationSortBy(),
			isOrderByDesc: this.quotationIsOrderDesc(),
		};

		this.projectService.exportQuotations(quotationModel).subscribe({
			next: (response) => {
				const blob = new Blob([response], {
					type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
				});
				const url = window.URL.createObjectURL(blob);
				const a = document.createElement('a');
				a.href = url;
				a.download = `quotations_lead_${this.leadId}.xlsx`;
				a.click();
				window.URL.revokeObjectURL(url);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Private Helper Methods ====================
	private setupBreadcrumb() {
		this.breadcrumbItems = [
			{ label: 'Leads & Quotations', url: '/leads-quotations' },
			{ label: this.data().client?.name, url: `/leads-quotations/${this.leadId}`, isActive: true },
		];
	}

	private setupTableHeaders() {
		this.onQuotationRowClick = (item: GetQuotationListingResponseModel) => {
			this.router.navigate([`/leads-quotations/${this.leadId}/add-quotation/${item.id}`]);
		};

		this.quotationHeaders = [
			{
				label: 'Quotation No',
				key: 'quotationCode',
				type: TableColumnType.default,
				sortProperty: 'QuotationCode',
				sortable: true,
				sortOrder: SortOrder.asc,
			},
			{
				label: 'Amount (MYR)',
				key: 'totalAmount',
				type: TableColumnType.currency,
				sortProperty: 'TotalAmount',
				sortable: true,
				sortOrder: SortOrder.none,
			},
			// {
			// 	label: 'Created By',
			// 	key: 'createdBy',
			// 	type: TableColumnType.default,
			// 	sortable: false,
			// 	sortOrder: SortOrder.none,
			// },
			{
				label: 'Status',
				key: 'status',
				type: TableColumnType.enumTag,
				sortProperty: 'Status',
				sortable: true,
				sortOrder: SortOrder.none,
				enumDescription: QuotationStatusDescription,
				tags: QuotationStatusColorMapping,
			},
		];
	}
}
