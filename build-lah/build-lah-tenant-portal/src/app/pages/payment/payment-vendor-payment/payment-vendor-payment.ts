import {
	Component,
	Inject,
	Input,
	PLATFORM_ID,
	signal,
	ViewChild,
	WritableSignal,
} from '@angular/core';
import { Table } from '../../../shared/components/data-display/table/table';
import { FormControl } from '@angular/forms';
import { TableActionModel, TableHeader } from '../../../core/models/ui/table';
import { FormInputType, SortOrder, TableColumnType } from '../../../core/models/ui/enum';
import { ErrorService } from '../../../core/services/error.service';
import { PopupService } from '../../../shared/services/popup.service';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { DateRangePicker } from '../../../shared/components/forms/date-range-picker/date-range-picker';
import { DropdownMenu } from '../../../shared/components/forms/dropdown-menu/dropdown-menu';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import {
	InvoiceStatusColorMapping,
	InvoiceStatusDescription,
} from '../../../core/models/payment/enum';
import {
	GetVendorPaymentsListingRequestModel,
	PortfolioVendorPaymentListingResponseModel,
	VendorPaymentListingResponseModel,
} from '../../../core/models/payment/payment-model';
import { Subscription } from 'rxjs';
import { PaymentService } from '../../../core/services/api/payment.service';
import { VoidVendorPayment } from '../void-vendor-payment/void-vendor-payment';

@Component({
	selector: 'app-payment-vendor-payment',
	imports: [Table, FormInput, DateRangePicker, DropdownMenu, Button],
	templateUrl: './payment-vendor-payment.html',
	styleUrl: './payment-vendor-payment.scss',
})
export class PaymentVendorPayment {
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
	data: WritableSignal<PortfolioVendorPaymentListingResponseModel[]> = signal([]);
	startDate: WritableSignal<Date | null> = signal(null);
	endDate: WritableSignal<Date | null> = signal(null);
	selectedStatus: WritableSignal<string | null> = signal(null);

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
			key2: 'propertyName',
			type: TableColumnType.multiLine,
			sortProperty: 'VendorInvoice.Project.ProjectCode',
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
			label: 'Invoice No',
			key: 'invoiceNumber',
			type: TableColumnType.default,
			sortProperty: 'VendorInvoice.VendorInvoiceNumber',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Amount Invoiced',
			key: 'amountInvoiced',
			type: TableColumnType.currency,
			sortProperty: 'VendorInvoice.TotalAmount',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Amount Received',
			key: 'amountPaid',
			type: TableColumnType.currency,
			sortProperty: 'AmountPaid',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Date Received',
			key: 'paymentDate',
			type: TableColumnType.date,
			sortProperty: 'PaymentDate',
			sortable: true,
			sortOrder: SortOrder.desc,
		},
		{
			label: 'Status',
			key: 'status',
			type: TableColumnType.enumTag,
			sortProperty: 'VendorInvoice.Status',
			sortable: true,
			sortOrder: SortOrder.none,
			enumDescription: InvoiceStatusDescription,
			tags: InvoiceStatusColorMapping,
		},
	];

	actions: TableActionModel[] = [
		{ label: 'Void', icon: '', onClick: this.voidPayment.bind(this), isDeleteAction: true },
	];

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
		@Inject(PLATFORM_ID) private platform: Object
	) {}

	// ==================== Lifecycle ====================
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

		const model: GetVendorPaymentsListingRequestModel = {
			keywords: this.searchTerm.value,
			vendorId: null,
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

		this.dataSubscription = this.paymentService.getPortfolioVendorPaymentListing(model).subscribe({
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

	onStatusSelected(status: string) {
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
	voidPayment(item: VendorPaymentListingResponseModel) {
		const popup = this.popupService.openCustom(VoidVendorPayment);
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
