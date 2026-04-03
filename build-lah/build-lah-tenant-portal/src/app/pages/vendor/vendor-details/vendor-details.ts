import { Component, Inject, PLATFORM_ID, signal, ViewChild, WritableSignal } from '@angular/core';
import { CommunicationService } from '../../../core/services/communication.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import { VendorSupplierService } from '../../../core/services/api/vendor-supplier.service';
import { ErrorService } from '../../../core/services/error.service';
import {
	CreateVendorFeedbackRequestModel,
	GetVendorFeedbackListResponseModel,
	GetVendorSupplierResponseModel,
} from '../../../core/models/vendor-supplier/vendor-supplier-model';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { PopupService } from '../../../shared/services/popup.service';
import { EditVendor } from '../edit-vendor/edit-vendor';
import { isPlatformBrowser } from '@angular/common';
import { DeleteVendor } from '../delete-vendor/delete-vendor';
import { TableTagModel } from '../../../core/models/ui/table';
import {
	BankDescription,
	FormInputType,
	TableColumnType,
	TagColor,
} from '../../../core/models/ui/enum';
import { Country, State } from 'country-state-city';
import { Tab } from '../../../shared/components/layout/tab/tab';
import { forkJoin, Subscription } from 'rxjs';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { FormControl, Validators } from '@angular/forms';
import { TenantService } from '../../../core/services/api/tenant.service';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { TenantDropdownModel } from '../../../core/models/tenant/tenant-model';
import { DATE_FORMATS } from '../../../core/constants/general.constants';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { CatalogueExplorer } from '../catalogue-explorer/catalogue-explorer';
import { FileExplorerSwitch } from '../../../shared/components/file-management/file-explorer-switch/file-explorer-switch';
import { MetaDataDetails } from '../../../core/models/ui/meta-data';
import { MetaData } from '../../../shared/components/data-display/meta-data/meta-data';
import { VendorDetailsProjects } from '../vendor-details-projects/vendor-details-projects';
import { VendorDetailsInvoice } from '../vendor-details-invoice/vendor-details-invoice';
import { Comments } from '../../../shared/components/comments/comments/comments';
import { CommentModel } from '../../../core/models/ui/comment';

@Component({
	selector: 'app-vendor-details',
	imports: [
		Breadcrumb,
		Button,
		Tab,
		FormInput,
		CatalogueExplorer,
		FileExplorerSwitch,
		MetaData,
		VendorDetailsProjects,
		VendorDetailsInvoice,
		Comments,
	],
	templateUrl: './vendor-details.html',
	styleUrl: './vendor-details.scss',
})
export class VendorDetails {
	// ==================== ViewChild ====================
	@ViewChild('catalogueExplorer') catalogueExplorer: CatalogueExplorer;

	// ==================== Route & State ====================
	protected title = 'Vendor';
	vendorId: string;

	// ==================== Form ====================
	newComment: FormControl = new FormControl('', [Validators.required]);
	catalogueSearchTerm: FormControl = new FormControl('');

	// ==================== Subscriptions ====================
	dataSubscription: Subscription;
	routeSubscription: Subscription;

	// ==================== Data & State ====================
	data: WritableSignal<GetVendorSupplierResponseModel> = signal(
		{} as GetVendorSupplierResponseModel
	);
	feedbacks: WritableSignal<CommentModel[]> = signal([]);
	tagsColor: TableTagModel[] = [];
	tenantDropdownOptions: DropdownMenuOption[] = [];
	metaData: MetaDataDetails[] = [];

	// ==================== UI State ====================
	tabNames: string[] = ['Catalogues', 'Projects', 'Invoice'];
	selectedTab: WritableSignal<number> = signal(0);
	isAddingCommentLoading: boolean = false;
	catalogueView: 'grid' | 'list' = 'grid';
	showProjectFilters: boolean = false;
	showInvoiceFilters: boolean = false;

	// ==================== Breadcrumbs ====================
	breadcrumbItems: BreadcrumbItemModel[] = [{ label: 'Vendor', url: '/vendors' }];

	// ==================== Reassigned Variables ====================
	FormInputType = FormInputType;

	// ==================== Constants ====================
	DATE_FORMATS = DATE_FORMATS;

	// ==================== Lifecycle ====================
	constructor(
		private communicationService: CommunicationService,
		private activatedRoute: ActivatedRoute,
		private vendorService: VendorSupplierService,
		private errorService: ErrorService,
		private popupService: PopupService,
		private router: Router,
		private tenantService: TenantService,
		@Inject(PLATFORM_ID) private platformId: Object
	) {}

	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.title);

		if (isPlatformBrowser(this.platformId)) {
			this.routeSubscription = this.activatedRoute.paramMap.subscribe((params) => {
				this.vendorId = params.get('id');
				this.fetchData();
			});
		}
	}

	ngOnDestroy() {
		this.routeSubscription?.unsubscribe();
		this.dataSubscription?.unsubscribe();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		if (!this.vendorId) return;
		this.dataSubscription?.unsubscribe();

		const apiCalls = [
			this.vendorService.getVendorSupplierById(this.vendorId),
			this.vendorService.getVendorFeedbackList({ vendorSupplierId: this.vendorId }),
			this.tenantService.getTenantDropdown(),
		];

		this.dataSubscription = forkJoin(apiCalls).subscribe({
			next: ([details, feedbacks, tenants]) => {
				this.data.set(details as GetVendorSupplierResponseModel);

				if (!this.breadcrumbItems[1]) {
					this.breadcrumbItems.push({
						label: (details as GetVendorSupplierResponseModel).contactPerson,
						isActive: true,
					});
				}

				const comments: CommentModel[] = (
					(feedbacks as any).data as GetVendorFeedbackListResponseModel[]
				).map((feedback) => {
					return {
						id: feedback.id,
						authorName: feedback.authorName,
						authorProfileImageUrl: feedback.authorProfileImageUrl,
						content: feedback.comment,
						createdAt: feedback.createdAt,
					};
				});
				this.feedbacks.set(comments);

				this.tenantDropdownOptions = (tenants as TenantDropdownModel[]).map((tenant) => ({
					label: tenant.fullName,
					value: tenant.id,
				}));

				const tagColorValues = Object.values(TagColor).filter(
					(v) => typeof v === 'string'
				) as unknown as TagColor[];
				this.tagsColor = (details as GetVendorSupplierResponseModel).categories.map(
					(category, index) => ({
						label: category.name,
						color: tagColorValues[index % tagColorValues.length],
					})
				);

				this.metaData = [
					{
						label: 'Category',
						value: this.data().categories.map((cat) => cat.name),
						type: TableColumnType.multiTag,
						tags: this.tagsColor,
					},
					{
						label: 'Contact Number',
						value: this.data().phoneNumber,
						type: TableColumnType.default,
					},
					{ label: 'Company Name', value: this.data().companyName, type: TableColumnType.default },
					{ label: 'Description', value: this.data().description, type: TableColumnType.default },
					{ label: 'Address', value: this.getAddress(), type: TableColumnType.default },
					{
						label: 'Bank',
						value: this.data().bank,
						type: TableColumnType.enum,
						enumDescription: BankDescription,
					},
					{
						label: 'Bank Account Name',
						value: this.data().accountName,
						type: TableColumnType.default,
					},
					{
						label: 'Bank Account Number',
						value: this.data().accountNumber,
						type: TableColumnType.default,
					},
				];
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	refreshComments() {
		this.vendorService.getVendorFeedbackList({ vendorSupplierId: this.vendorId }).subscribe({
			next: (feedbacks) => {
				const comments = ((feedbacks as any).data as GetVendorFeedbackListResponseModel[]).map(
					(feedback) => {
						return {
							id: feedback.id,
							authorName: feedback.authorName,
							authorProfileImageUrl: feedback.authorProfileImageUrl,
							content: feedback.comment,
							createdAt: feedback.createdAt,
						};
					}
				);
				this.feedbacks.set(comments);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Popup Handlers ====================
	openEditPopup() {
		const popup = this.popupService.openCustom(EditVendor);
		popup.componentInstance.vendorId = this.vendorId;
		popup.result.then((result) => {
			if (result === 'delete') {
				this.openDeletePopup();
			} else if (result) {
				this.fetchData();
			}
		});
	}

	openDeletePopup() {
		const popup = this.popupService.openCustom(DeleteVendor);
		popup.componentInstance.vendorId = this.vendorId;
		popup.result.then((result) => {
			if (result) {
				this.router.navigate(['/vendors']);
			}
		});
	}

	// ==================== UI Helpers ====================
	getColor(id: string) {
		const tag = this.tagsColor.find((tag) => tag.label === id);
		return tag ? tag.color : TagColor.grey;
	}

	getAddress() {
		const addressParts = [
			this.data().addressLine1,
			this.data().addressLine2,
			this.data().postalCode,
			this.data().city,
			State.getStateByCodeAndCountry(this.data().state, this.data().country)?.name,
			Country.getCountryByCode(this.data().country)?.name,
		].filter((part) => part && part.trim() !== '');

		return addressParts.join(', ');
	}

	// ==================== Action Handlers ====================
	submitComment() {
		if (this.newComment.invalid) {
			return;
		}

		this.isAddingCommentLoading = true;

		const mode: CreateVendorFeedbackRequestModel = {
			vendorSupplierId: this.vendorId,
			comment: this.newComment.value,
		};

		this.vendorService
			.createVendorFeedback(mode)
			.subscribe({
				next: (res) => {
					this.newComment.setValue('');
					this.refreshComments();
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isAddingCommentLoading = false;
			});
	}

	getUserName(tenantId: string) {
		const tenant = this.tenantDropdownOptions.find((t) => t.value === tenantId);
		return tenant ? tenant.label : 'Unknown User';
	}

	switchView(view: 'grid' | 'list') {
		this.catalogueView = view;
	}

	onOpenCreate() {
		this.catalogueExplorer.openCreateCataloguePopup();
	}

	toggleFilter() {
		if (this.selectedTab() === 1) {
			this.showProjectFilters = !this.showProjectFilters;
		} else if (this.selectedTab() === 2) {
			this.showInvoiceFilters = !this.showInvoiceFilters;
		}
	}
}
