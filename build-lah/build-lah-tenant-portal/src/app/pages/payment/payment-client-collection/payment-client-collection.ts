import { Component, Input, signal, ViewChild, WritableSignal } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ErrorService } from '../../../core/services/error.service';
import { PopupService } from '../../../shared/services/popup.service';
import { TableActionModel, TableHeader } from '../../../core/models/ui/table';
import { FormInputType, SortOrder, TableColumnType } from '../../../core/models/ui/enum';
import { Table } from '../../../shared/components/data-display/table/table';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { DropdownMenu } from '../../../shared/components/forms/dropdown-menu/dropdown-menu';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { DateRangePicker } from '../../../shared/components/forms/date-range-picker/date-range-picker';
import {
	PaymentStageStatus,
	PaymentStageStatusColorMapping,
	PaymentStageStatusDescription,
} from '../../../core/models/payment/enum';
import { PaymentService } from '../../../core/services/api/payment.service';
import { Subscription } from 'rxjs';
import {
	ClientCollectionListingResponseModel,
	GetClientCollectionsRequestModel,
} from '../../../core/models/payment/payment-model';
import { VoidClientPayment } from '../void-client-payment/void-client-payment';

@Component({
	selector: 'app-payment-client-collection',
	imports: [Table, FormInput, Button, DateRangePicker, DropdownMenu],
	templateUrl: './payment-client-collection.html',
	styleUrl: './payment-client-collection.scss',
})
export class PaymentClientCollection {
	// ==================== Inputs ====================
	@Input() showFilter: boolean = true;
	@Input() selectedUserId: string | null = null;
	@Input() isAdmin: boolean = false;

	// ==================== ViewChild ====================
	@ViewChild('rangeDatepicker') rangeDatepicker: DateRangePicker;
	@ViewChild('statusDropdown') statusDropdown: DropdownMenu;

	// ==================== Form ====================
	searchTerm: FormControl = new FormControl('');

	// ==================== Subscriptions ====================
	dataSubscription: Subscription;
	searchTermSubscription: Subscription;

	// ==================== Data & State ====================
	data: WritableSignal<ClientCollectionListingResponseModel[]> = signal([]);
	startDate: WritableSignal<Date | null> = signal(null);
	endDate: WritableSignal<Date | null> = signal(null);
	selectedStatus: WritableSignal<PaymentStageStatus | null> = signal(null);

	// ==================== Table State ====================
	currentPage: WritableSignal<number> = signal(1);
	totalItems: WritableSignal<number> = signal(0);
	itemsPerPage: WritableSignal<number> = signal(15);
	sortBy: WritableSignal<string> = signal('PaymentDate');
	isOrderDesc: WritableSignal<boolean> = signal(true);
	headers: TableHeader[] = [
		{
			label: 'Project Code | Project Title',
			key: 'projectCode',
			key2: 'projectName',
			type: TableColumnType.multiLine,
			sortProperty: 'ClientInvoice.Project.ProjectCode',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Client',
			key: 'clientName',
			type: TableColumnType.default,
			sortProperty: 'ClientInvoice.Project.Lead.Client.Name',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Stages',
			key: 'stages',
			type: TableColumnType.default,
			sortProperty: 'ClientInvoice.ProjectPaymentTermStage.StageNumber',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Invoice No',
			key: 'invoiceNumber',
			type: TableColumnType.default,
			sortProperty: 'ClientInvoice.InvoiceNumber',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Amount Invoiced',
			key: 'amountInvoiced',
			type: TableColumnType.currency,
			sortProperty: 'ClientInvoice.AmountInvoiced',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Amount Received',
			key: 'amountReceived',
			type: TableColumnType.currency,
			sortProperty: 'AmountReceived',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Date Received',
			key: 'dateReceived',
			type: TableColumnType.date,
			sortProperty: 'PaymentDate',
			sortable: true,
			sortOrder: SortOrder.desc,
		},
		{
			label: 'Status',
			key: 'status',
			type: TableColumnType.enumTag,
			sortProperty: 'ClientInvoice.ProjectPaymentTermStage.Status',
			sortable: true,
			sortOrder: SortOrder.none,
			enumDescription: PaymentStageStatusDescription,
			tags: PaymentStageStatusColorMapping,
		},
	];

	actions: TableActionModel[] = [
		{ label: 'Void', icon: '', onClick: this.voidPayment.bind(this), isDeleteAction: true },
	];

	// ==================== Dropdowns ====================
	paymentStageStatusesDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal(
		Object.entries(PaymentStageStatusDescription).map(([key, value]) => ({
			label: value,
			value: key,
		}))
	);

	// ==================== Reassigned Variables ====================
	FormInputType = FormInputType;

	// ==================== Lifecycle ====================
	constructor(
		private errorService: ErrorService,
		private popupService: PopupService,
		private paymentService: PaymentService
	) {}

	ngOnInit() {
		this.searchTermSubscription = this.searchTerm.valueChanges.subscribe(() => {
			this.currentPage.set(1);
			this.fetchData();
		});
	}

	ngOnDestroy() {
		this.dataSubscription?.unsubscribe();
		this.searchTermSubscription?.unsubscribe();
	}

	ngOnChanges() {
		this.fetchData();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		this.dataSubscription?.unsubscribe();

		const model: GetClientCollectionsRequestModel = {
			keywords: this.searchTerm.value,
			projectId: null,
			invoiceId: null,
			fromDate: this.startDate() ?? null,
			toDate: this.endDate() ?? null,
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			currentPage: this.currentPage(),
		};

		this.dataSubscription = this.paymentService.getClientCollectionListing(model).subscribe({
			next: (response) => {
				this.data.set(response.data);
				this.totalItems.set(response.totalCount);
				this.currentPage.set(response.pageIndex);
				this.itemsPerPage.set(response.take);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Action Handlers ====================
	onDateRangeSelect(event: any) {
		this.startDate.set(event.fromDate);
		this.endDate.set(event.toDate);
		this.currentPage.set(1);
		this.fetchData();
	}

	onStatusSelected(status: PaymentStageStatus) {
		this.selectedStatus.set(status);
		this.currentPage.set(1);
		this.fetchData();
	}

	clearFilters() {
		this.searchTerm.setValue('');
		this.startDate.set(null);
		this.endDate.set(null);
		this.selectedStatus.set(null);
		this.statusDropdown.clearSelection();
		this.rangeDatepicker.clearDate();
		this.currentPage.set(1);
		this.fetchData();
	}

	// ==================== Popup Handlers ====================
	voidPayment(item: ClientCollectionListingResponseModel) {
		const popup = this.popupService.openCustom(VoidClientPayment);
		popup.componentInstance.projectId = item.projectId;
		popup.componentInstance.invoiceId = item.invoiceId;
		popup.componentInstance.paymentId = item.id;
		popup.result.then((result) => {
			if (result) {
				this.fetchData();
			}
		});
	}

	onPageSizeChange(newPageSize: number) {
		this.itemsPerPage.set(newPageSize);
		this.currentPage.set(1);
		this.fetchData();
	}

	onPageChange(newPage: number) {
		this.currentPage.set(newPage);
		this.fetchData();
	}

	onSortChange(header: TableHeader) {
		if (header.sortProperty === this.sortBy()) {
			this.isOrderDesc.set(header.sortOrder === SortOrder.asc ? false : true);
		} else {
			this.sortBy.set(header.sortProperty || header.key);
			this.isOrderDesc.set(false);
		}

		this.fetchData();
	}
}
