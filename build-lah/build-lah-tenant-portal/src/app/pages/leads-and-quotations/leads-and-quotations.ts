import { Component, Inject, PLATFORM_ID, signal, ViewChild, WritableSignal } from '@angular/core';
import { CommunicationService } from '../../core/services/communication.service';
import { Table } from '../../shared/components/data-display/table/table';
import { TableActionModel, TableHeader } from '../../core/models/ui/table';
import { FormInputType, SortOrder, TableColumnType, TagColor } from '../../core/models/ui/enum';
import {
	LeadSource,
	LeadSourceDescription,
	LeadStatus,
	LeadStatusColorMapping,
	LeadStatusDescription,
	PropertyType,
	PropertyTypeDescription,
} from '../../core/models/lead/enum';
import { Button } from '../../shared/components/ui-elements/button/button';
import { StatsBox } from '../../shared/components/data-display/stats-box/stats-box';
import { PaymentBar } from '../../shared/components/charts/payment-bar/payment-bar';
import { BreakdownBar } from '../../shared/components/charts/breakdown-bar/breakdown-bar';
import { BreakdownBarModel } from '../../core/models/ui/breakdown-bar';
import {
	GetLeadListingRequestModel,
	GetLeadListingResponseModel,
} from '../../core/models/lead/lead-model';
import { BreakpointService } from '../../shared/services/breakpoint.service';
import { forkJoin, Subscription } from 'rxjs';
import { PopupService } from '../../shared/services/popup.service';
import { LeadService } from '../../core/services/api/lead.service';
import { FormControl } from '@angular/forms';
import { ErrorService } from '../../core/services/error.service';
import { AddLead } from './add-lead/add-lead';
import { FormInput } from '../../shared/components/forms/form-input/form-input';
import { DropdownMenu } from '../../shared/components/forms/dropdown-menu/dropdown-menu';
import { DropdownMenuOption } from '../../core/models/ui/dropdown-menu';
import { EditLead } from './edit-lead/edit-lead';
import { isPlatformBrowser } from '@angular/common';
import { DeleteLead } from './delete-lead/delete-lead';
import { Router } from '@angular/router';
import { DateRangePicker } from '../../shared/components/forms/date-range-picker/date-range-picker';
import { TenantService } from '../../core/services/api/tenant.service';
import { ListingModel } from '../../core/models/base.model';
import { TenantDropdownModel } from '../../core/models/tenant/tenant-model';

@Component({
	selector: 'app-leads-and-quotations',
	imports: [
		Table,
		Button,
		StatsBox,
		PaymentBar,
		BreakdownBar,
		FormInput,
		DropdownMenu,
		DateRangePicker,
	],
	templateUrl: './leads-and-quotations.html',
	styleUrl: './leads-and-quotations.scss',
})
export class LeadsAndQuotations {
	// ==================== ViewChild ====================
	@ViewChild('handlerDropdown') handlerDropdown: DropdownMenu;
	@ViewChild('sourceDropdown') sourceDropdown: DropdownMenu;
	@ViewChild('statusDropdown') statusDropdown: DropdownMenu;
	@ViewChild('propertyTypeDropdown') propertyTypeDropdown: DropdownMenu;
	@ViewChild('rangePicker') rangePicker: DateRangePicker;

	// ==================== UI State ====================
	protected title = 'Lead & Quotation';
	isExpanded: WritableSignal<boolean> = signal(false);
	isLg = signal(false);
	showFilter: WritableSignal<boolean> = signal(false);

	// ==================== Form ====================
	searchTerm: FormControl<string> = new FormControl('');
	minBudget: FormControl<number | null> = new FormControl(null);
	maxBudget: FormControl<number | null> = new FormControl(null);

	// ==================== Subscriptions ====================
	dataSubscription: Subscription;
	searchTermSubscription: Subscription;
	minBudgetSubscription: Subscription;
	maxBudgetSubscription: Subscription;
	breakpointSubscription: Subscription;

	// ==================== Data & State ====================
	selectedSource: WritableSignal<LeadSource | null> = signal(null);
	selectedStatus: WritableSignal<LeadStatus | null> = signal(null);
	selectedPropertyType: WritableSignal<PropertyType | null> = signal(null);
	selectedHandler: WritableSignal<string | null> = signal(null);
	selectedClient: WritableSignal<string | null> = signal(null);
	selectedStartDate: WritableSignal<Date | null> = signal(null);
	selectedEndDate: WritableSignal<Date | null> = signal(null);
	data: WritableSignal<GetLeadListingResponseModel[]> = signal([]);

	// ==================== Table State ====================
	currentPage: WritableSignal<number> = signal(1);
	totalItems: WritableSignal<number> = signal(0);
	itemsPerPage: WritableSignal<number> = signal(15);
	sortBy: WritableSignal<string> = signal('CreatedAt');
	isOrderDesc: WritableSignal<boolean> = signal(true);

	// ==================== Dropdowns ====================
	handlersDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal([]);
	leadSourcesDropdownOptions: DropdownMenuOption[] = Object.entries(LeadSourceDescription).map(
		([key, value]) => ({
			label: value,
			value: key,
		})
	);
	leadStatusesDropdownOptions: DropdownMenuOption[] = Object.entries(LeadStatusDescription).map(
		([key, value]) => ({
			label: value,
			value: key,
		})
	);
	propertyTypesDropdownOptions: DropdownMenuOption[] = Object.entries(PropertyTypeDescription).map(
		([key, value]) => ({
			label: value,
			value: key,
		})
	);

	// ==================== Constants ====================
	leadsBreakdownItems: BreakdownBarModel[] = [
		{ label: 'Ads', amount: 50, color: TagColor.blue },
		{ label: 'Text In', amount: 5, color: TagColor.green },
		{ label: 'Referrals', amount: 30, color: TagColor.orange },
		{ label: 'Atap', amount: 80, color: TagColor.red },
		{ label: 'Qanvast', amount: 20, color: TagColor.purple },
	];

	onTableRowClick(item: GetLeadListingResponseModel) {
		this.router.navigate(['/leads-quotations', item.id]);
	}

	headers: TableHeader[] = [
		{
			label: 'Date',
			key: 'createdAt',
			type: TableColumnType.date,
			sortProperty: 'CreatedAt',
			sortable: true,
			sortOrder: SortOrder.desc,
		},
		{
			label: 'Assigned To',
			key: 'handlerName',
			type: TableColumnType.default,
			sortProperty: 'Handler.FullName',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Client',
			key: 'clientName',
			type: TableColumnType.default,
			sortProperty: 'Client.Name',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Property Type',
			key: 'propertyType',
			type: TableColumnType.enum,
			sortProperty: 'PropertyType',
			sortable: true,
			sortOrder: SortOrder.none,
			enumDescription: PropertyTypeDescription,
		},
		{
			label: 'Property Name',
			key: 'propertyName',
			type: TableColumnType.default,
			sortProperty: 'Property.PropertyName',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Budget',
			key: 'budget',
			type: TableColumnType.currency,
			sortProperty: 'Budget',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Status',
			key: 'status',
			type: TableColumnType.enumTag,
			sortProperty: 'Status',
			sortable: true,
			sortOrder: SortOrder.none,
			enumDescription: LeadStatusDescription,
			tags: LeadStatusColorMapping,
		},
		{
			label: 'Lead Source',
			key: 'source',
			type: TableColumnType.enum,
			sortProperty: 'Source',
			sortable: true,
			sortOrder: SortOrder.none,
			enumDescription: LeadSourceDescription,
		},
	];

	actions: TableActionModel[] = [
		{
			label: 'Edit',
			icon: '',
			onClick: this.editLead.bind(this),
		},
		{
			label: 'Delete',
			icon: '',
			onClick: this.deleteLead.bind(this),
			isDeleteAction: true,
		},
	];

	// ==================== Reassigned Variables ====================
	FormInputType = FormInputType;

	// ==================== Lifecycle ====================
	constructor(
		private communicationService: CommunicationService,
		private breakpointService: BreakpointService,
		private popupService: PopupService,
		private leadService: LeadService,
		private errorService: ErrorService,
		private router: Router,
		private tenantService: TenantService,
		@Inject(PLATFORM_ID) private platformId: Object
	) {}

	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.title);

		this.breakpointSubscription = this.breakpointService.isLg$.subscribe((isLg) => {
			this.isLg.set(isLg);
		});

		this.searchTermSubscription = this.searchTerm.valueChanges.subscribe(() => {
			this.currentPage.set(1);
			this.refreshData();
		});

		this.minBudgetSubscription = this.minBudget.valueChanges.subscribe(() => {
			this.currentPage.set(1);
			this.refreshData();
		});

		this.maxBudgetSubscription = this.maxBudget.valueChanges.subscribe(() => {
			this.currentPage.set(1);
			this.refreshData();
		});

		if (isPlatformBrowser(this.platformId)) {
			this.fetchData();
		}
	}

	ngOnDestroy() {
		this.breakpointSubscription?.unsubscribe();
		this.searchTermSubscription?.unsubscribe();
		this.minBudgetSubscription?.unsubscribe();
		this.maxBudgetSubscription?.unsubscribe();
		this.dataSubscription?.unsubscribe();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		this.dataSubscription?.unsubscribe();

		const model: GetLeadListingRequestModel = {
			keywords: this.searchTerm.value,
			sources: this.selectedSource() ? [this.selectedSource()] : null,
			statuses: this.selectedStatus() ? [this.selectedStatus()] : null,
			propertyTypes: this.selectedPropertyType() ? [this.selectedPropertyType()] : null,
			handlerIds: this.selectedHandler() ? [this.selectedHandler()] : null,
			// clientIds: this.selectedClient() ? [this.selectedClient()] : null,
			minBudget: this.minBudget.value,
			maxBudget: this.maxBudget.value,
			fromDate: this.selectedStartDate(),
			toDate: this.selectedEndDate(),
			currentPage: this.currentPage(),
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
		};

		const apiCalls = [this.leadService.getLeads(model), this.tenantService.getTenantDropdown()];

		this.dataSubscription = forkJoin(apiCalls).subscribe({
			next: ([leadsResponse, tenantResponse]) => {
				this.data.set((leadsResponse as ListingModel<GetLeadListingResponseModel>).data);
				this.totalItems.set(
					(leadsResponse as ListingModel<GetLeadListingResponseModel>).totalCount
				);
				this.currentPage.set(
					(leadsResponse as ListingModel<GetLeadListingResponseModel>).pageIndex
				);
				this.itemsPerPage.set((leadsResponse as ListingModel<GetLeadListingResponseModel>).take);

				this.handlersDropdownOptions.set(
					(tenantResponse as TenantDropdownModel[]).map((tenant) => {
						return {
							label: tenant.fullName,
							value: tenant.id,
						};
					})
				);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	refreshData() {
		this.dataSubscription?.unsubscribe();

		const model: GetLeadListingRequestModel = {
			keywords: this.searchTerm.value,
			sources: this.selectedSource() ? [this.selectedSource()] : null,
			statuses: this.selectedStatus() ? [this.selectedStatus()] : null,
			propertyTypes: this.selectedPropertyType() ? [this.selectedPropertyType()] : null,
			handlerIds: this.selectedHandler() ? [this.selectedHandler()] : null,
			// clientIds: this.selectedClient() ? [this.selectedClient()] : null,
			minBudget: this.minBudget.value,
			maxBudget: this.maxBudget.value,
			fromDate: this.selectedStartDate(),
			toDate: this.selectedEndDate(),
			currentPage: this.currentPage(),
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
		};

		this.dataSubscription = this.leadService.getLeads(model).subscribe({
			next: (leadsResponse) => {
				this.data.set((leadsResponse as ListingModel<GetLeadListingResponseModel>).data);
				this.totalItems.set(
					(leadsResponse as ListingModel<GetLeadListingResponseModel>).totalCount
				);
				this.currentPage.set(
					(leadsResponse as ListingModel<GetLeadListingResponseModel>).pageIndex
				);
				this.itemsPerPage.set((leadsResponse as ListingModel<GetLeadListingResponseModel>).take);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Action Handlers ====================
	toggleExpand() {
		this.isExpanded.set(!this.isExpanded());
	}

	toggleFilter() {
		this.showFilter.set(!this.showFilter());
	}

	export() {
		const model: GetLeadListingRequestModel = {
			keywords: this.searchTerm.value,
			sources: this.selectedSource() ? [this.selectedSource()] : null,
			statuses: this.selectedStatus() ? [this.selectedStatus()] : null,
			propertyTypes: this.selectedPropertyType() ? [this.selectedPropertyType()] : null,
			handlerIds: this.selectedHandler() ? [this.selectedHandler()] : null,
			// clientIds: this.selectedClient() ? [this.selectedClient()] : null,
			minBudget: this.minBudget.value,
			maxBudget: this.maxBudget.value,
			fromDate: this.selectedStartDate(),
			toDate: this.selectedEndDate(),
			currentPage: this.currentPage(),
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
		};

		this.leadService.exportLeads(model).subscribe({
			next: (response) => {
				const blob = new Blob([response], {
					type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
				});
				const url = window.URL.createObjectURL(blob);
				const a = document.createElement('a');
				a.href = url;
				a.download = 'inventory-items.xlsx';
				a.click();
				window.URL.revokeObjectURL(url);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	openCreateLeadPopup() {
		const popup = this.popupService.openCustom(AddLead);
		popup.result.then((result: any) => {
			if (result) {
				this.refreshData();
			}
		});
	}

	onRedirectToAddQuotationPage() {
		this.router.navigate(['/leads-quotations/add-quotation']);
	}

	clearFilters() {
		this.searchTerm.setValue('');
		this.selectedHandler.set(null);
		this.handlerDropdown.clearSelection();
		this.selectedSource.set(null);
		this.sourceDropdown.clearSelection();
		this.selectedStatus.set(null);
		this.statusDropdown.clearSelection();
		this.selectedPropertyType.set(null);
		this.propertyTypeDropdown.clearSelection();
		this.selectedHandler.set(null);
		this.selectedClient.set(null);
		this.minBudget.setValue(null);
		this.maxBudget.setValue(null);
		this.selectedStartDate.set(null);
		this.selectedEndDate.set(null);
		this.rangePicker.clearDate();
		this.currentPage.set(1);
		this.refreshData();
	}

	onHandlerSelected(handlerId: string | null) {
		this.selectedHandler.set(handlerId);
		this.currentPage.set(1);
		this.refreshData();
	}

	onSourceSelected(source: LeadSource | null) {
		this.selectedSource.set(source);
		this.currentPage.set(1);
		this.refreshData();
	}

	onStatusSelected(status: LeadStatus | null) {
		this.selectedStatus.set(status);
		this.currentPage.set(1);
		this.refreshData();
	}

	onPropertyTypeSelected(propertyType: PropertyType | null) {
		this.selectedPropertyType.set(propertyType);
		this.currentPage.set(1);
		this.refreshData();
	}

	onSelectDate(event: any) {
		this.selectedStartDate.set(event.fromDate);
		this.selectedEndDate.set(event.toDate);
		this.currentPage.set(1);
		this.refreshData();
	}

	editLead(item: GetLeadListingResponseModel) {
		const popup = this.popupService.openCustom(EditLead);
		popup.componentInstance.leadId = item.id;
		popup.result.then((result: any) => {
			if (result === 'delete') {
				this.deleteLead(item);
			} else if (result) {
				this.refreshData();
			}
		});
	}

	deleteLead(item: GetLeadListingResponseModel) {
		const popup = this.popupService.openCustom(DeleteLead);
		popup.componentInstance.leadId = item.id;
		popup.result.then((result: any) => {
			if (result) {
				this.refreshData();
			}
		});
	}

	onPageSizeChange(newPageSize: number) {
		this.itemsPerPage.set(newPageSize);
		this.currentPage.set(1);
		this.refreshData();
	}

	onPageChange(newPage: number) {
		this.currentPage.set(newPage);
		this.refreshData();
	}

	onSortChange(header: TableHeader) {
		if (header.sortProperty === this.sortBy()) {
			this.isOrderDesc.set(header.sortOrder === SortOrder.asc ? false : true);
		} else {
			this.sortBy.set(header.sortProperty || header.key);
			this.isOrderDesc.set(false);
		}

		this.refreshData();
	}
}
