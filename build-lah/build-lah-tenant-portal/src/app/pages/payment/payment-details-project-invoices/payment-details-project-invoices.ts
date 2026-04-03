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
import { Subscription } from 'rxjs';
import {
	ClientInvoiceListingResponseModel,
	GetClientInvoicesRequestModel,
} from '../../../core/models/payment/payment-model';
import { PaymentService } from '../../../core/services/api/payment.service';
import { VoidClientInvoice } from '../void-client-invoice/void-client-invoice';
import { ProjectDetailResponseModel } from '../../../core/models/project/project-model';
import { Router } from '@angular/router';

@Component({
	selector: 'app-payment-details-project-invoices',
	imports: [FormInput, DateRangePicker, DropdownMenu, Button, Table],
	templateUrl: './payment-details-project-invoices.html',
	styleUrl: './payment-details-project-invoices.scss',
})
export class PaymentDetailsProjectInvoices {
	// ==================== Inputs ====================
	@Input() projectId: string | null = null;
	@Input() project: ProjectDetailResponseModel = null;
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
	data: WritableSignal<ClientInvoiceListingResponseModel[]> = signal([]);
	startDate: WritableSignal<Date | null> = signal(null);
	endDate: WritableSignal<Date | null> = signal(null);
	selectedStatus: WritableSignal<InvoiceStatus | null> = signal(null);

	// ==================== Table State ====================
	currentPage: WritableSignal<number> = signal(1);
	totalItems: WritableSignal<number> = signal(0);
	itemsPerPage: WritableSignal<number> = signal(15);
	sortBy: WritableSignal<string> = signal('ProjectPaymentTermStage.StageNumber');
	isOrderDesc: WritableSignal<boolean> = signal(false);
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
			label: 'Client',
			key: 'clientName',
			type: TableColumnType.default,
			sortProperty: 'Project.Lead.Client.Name',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Stages',
			key: 'stages',
			type: TableColumnType.default,
			sortProperty: 'ProjectPaymentTermStage.StageNumber',
			sortable: true,
			sortOrder: SortOrder.asc,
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
			label: 'Amount Invoiced',
			key: 'amountInvoiced',
			type: TableColumnType.currency,
			sortProperty: 'AmountInvoiced',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Date Received',
			key: 'dateReceived',
			type: TableColumnType.date,
			sortProperty: 'IssuedDate',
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
			enumDescription: InvoiceStatusDescription,
			tags: InvoiceStatusColorMapping,
		},
	];

	onTableRowClick = (item: ClientInvoiceListingResponseModel) => {};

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
		private router: Router,
		@Inject(PLATFORM_ID) private platform: Object
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.onTableRowClick = (item: ClientInvoiceListingResponseModel) => {
			if (item.status === InvoiceStatus.Draft) {
				this.router.navigate([`payments/${this.projectId}/create-client-invoice/${item.id}`]);
			} else {
				this.router.navigate([`payments/${this.projectId}/client-invoices/${item.id}`]);
			}
		};

		this.searchTermSubscription = this.searchTerm.valueChanges.subscribe(() => {
			this.currentPage.set(1);
			this.fetchData();
		});

		this.fetchData();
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

		const model: GetClientInvoicesRequestModel = {
			status: this.selectedStatus() ?? null,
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
			.getClientInvoiceListingByProject(this.projectId, model)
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
	voidPayment(item: ClientInvoiceListingResponseModel) {
		const popup = this.popupService.openCustom(VoidClientInvoice);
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
