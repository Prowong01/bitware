import {
	Component,
	Inject,
	Input,
	PLATFORM_ID,
	signal,
	ViewChild,
	WritableSignal,
} from '@angular/core';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { DateRangePicker } from '../../../shared/components/forms/date-range-picker/date-range-picker';
import { DropdownMenu } from '../../../shared/components/forms/dropdown-menu/dropdown-menu';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { Table } from '../../../shared/components/data-display/table/table';
import { FormControl } from '@angular/forms';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import {
	InvoiceStatus,
	InvoiceStatusColorMapping,
	InvoiceStatusDescription,
} from '../../../core/models/payment/enum';
import { TableActionModel, TableHeader } from '../../../core/models/ui/table';
import { FormInputType, SortOrder, TableColumnType } from '../../../core/models/ui/enum';
import { ErrorService } from '../../../core/services/error.service';
import { PopupService } from '../../../shared/services/popup.service';
import { PaymentService } from '../../../core/services/api/payment.service';
import { Subscription } from 'rxjs';
import {
	GetVendorInvoicesRequestModel,
	VendorInvoiceListingResponseModel,
} from '../../../core/models/payment/payment-model';
import { VoidVendorInvoice } from '../void-vendor-invoice/void-vendor-invoice';
import { Router } from '@angular/router';

@Component({
	selector: 'app-payment-details-vendor-invoices',
	imports: [FormInput, DateRangePicker, DropdownMenu, Button, Table],
	templateUrl: './payment-details-vendor-invoices.html',
	styleUrl: './payment-details-vendor-invoices.scss',
})
export class PaymentDetailsVendorInvoices {
	// ==================== Inputs ====================
	@Input() projectId: string | null = null;
	@Input() showFilter: boolean = true;

	// ==================== ViewChild ====================
	@ViewChild('rangeDatepicker') rangeDatepicker: DateRangePicker;
	@ViewChild('statusDropdown') statusDropdown: DropdownMenu;

	// ==================== Form ====================
	searchTerm: FormControl = new FormControl('');

	// ==================== Subscriptions ====================
	dataSubscription: Subscription;
	searchTermSubscription: Subscription;

	// ==================== Data & State ====================
	data: WritableSignal<VendorInvoiceListingResponseModel[]> = signal([]);
	startDate: WritableSignal<Date | null> = signal(null);
	endDate: WritableSignal<Date | null> = signal(null);
	selectedStatus: WritableSignal<InvoiceStatus | null> = signal(null);

	// ==================== Table State ====================
	currentPage: WritableSignal<number> = signal(1);
	totalItems: WritableSignal<number> = signal(0);
	itemsPerPage: WritableSignal<number> = signal(15);
	sortBy: WritableSignal<string> = signal('DateInvoiced');
	isOrderDesc: WritableSignal<boolean> = signal(true);
	headers: TableHeader[] = [
		{
			label: 'Project Code | Project Title',
			key: 'projectCode',
			key2: 'propertyName',
			type: TableColumnType.multiLine,
			sortProperty: 'Project.ProjectCode',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Vendor',
			key: 'vendorName',
			type: TableColumnType.default,
			sortable: false,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Amount Invoiced',
			key: 'amountInvoiced',
			type: TableColumnType.currency,
			sortProperty: 'TotalAmount',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Amount Paid',
			key: 'amountPaid',
			type: TableColumnType.currency,
			sortProperty: 'PaidAmount',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Date Invoiced',
			key: 'dateInvoiced',
			type: TableColumnType.date,
			sortProperty: 'DateInvoiced',
			sortable: true,
			sortOrder: SortOrder.desc,
		},
		{
			label: 'Status',
			key: 'status',
			type: TableColumnType.enumTag,
			sortProperty: 'Status',
			sortable: true,
			sortOrder: SortOrder.none,
			enumDescription: InvoiceStatusDescription,
			tags: InvoiceStatusColorMapping,
		},
	];

	actions: TableActionModel[] = [
		{ label: 'Void', icon: '', onClick: this.voidPayment.bind(this), isDeleteAction: true },
	];

	onTableRowClick = (item: VendorInvoiceListingResponseModel) => {};

	// ==================== Dropdowns ====================
	invoiceStatusesDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal(
		Object.entries(InvoiceStatusDescription).map(([key, value]) => ({ label: value, value: key }))
	);

	// ==================== Reassigned Variables ====================
	FormInputType = FormInputType;

	constructor(
		private errorService: ErrorService,
		private popupService: PopupService,
		private paymentService: PaymentService,
		private router: Router,
		@Inject(PLATFORM_ID) private platform: Object
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.onTableRowClick = (item: VendorInvoiceListingResponseModel) => {
			if (item.status === InvoiceStatus.Draft) {
				this.router.navigate([`payments/${this.projectId}/create-vendor-invoice/${item.id}`]);
			} else {
				this.router.navigate([`payments/${this.projectId}/vendor-invoices/${item.id}`]);
			}
		};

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
		if (!this.projectId) return;

		this.dataSubscription?.unsubscribe();

		const model: GetVendorInvoicesRequestModel = {
			vendorId: null,
			status: this.selectedStatus(),
			isOverdue: null,
			fromDate: this.startDate() ?? null,
			toDate: this.endDate() ?? null,
			keywords: this.searchTerm.value,
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			currentPage: this.currentPage(),
		};

		this.dataSubscription = this.paymentService
			.getAllVendorInvoices(this.projectId, model)
			.subscribe({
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

	onStatusSelected(status: InvoiceStatus) {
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
	voidPayment(item: VendorInvoiceListingResponseModel) {
		const popup = this.popupService.openCustom(VoidVendorInvoice);
		popup.componentInstance.projectId = item.projectId;
		popup.componentInstance.invoiceId = item.id;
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
