import { Component, signal, ViewChild, WritableSignal } from '@angular/core';
import { FormInputType, SortOrder, TableColumnType, TagColor } from '../../../core/models/ui/enum';
import {
	InvoiceStatus,
	InvoiceStatusColorMapping,
	InvoiceStatusDescription,
	PaymentMethodDescription,
} from '../../../core/models/payment/enum';
import { MetaDataDetails } from '../../../core/models/ui/meta-data';
import {
	GetVendorPaymentsListingRequestModel,
	VendorInvoiceResponseModel,
	VendorPaymentListingResponseModel,
} from '../../../core/models/payment/payment-model';
import { VoidVendorPayment } from '../void-vendor-payment/void-vendor-payment';
import { VoidVendorInvoice } from '../void-vendor-invoice/void-vendor-invoice';
import { TableActionModel, TableHeader } from '../../../core/models/ui/table';
import { ProjectDetailResponseModel } from '../../../core/models/project/project-model';
import { ListingModel } from '../../../core/models/base.model';
import { debounceTime, forkJoin, Subscription } from 'rxjs';
import { PaymentService } from '../../../core/services/api/payment.service';
import { ErrorService } from '../../../core/services/error.service';
import { ActivatedRoute, Router } from '@angular/router';
import { PopupService } from '../../../shared/services/popup.service';
import { CommunicationService } from '../../../core/services/communication.service';
import { ProjectService } from '../../../core/services/api/project.service';
import { DateRangePicker } from '../../../shared/components/forms/date-range-picker/date-range-picker';
import { Form, FormArray, FormBuilder, FormControl } from '@angular/forms';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import { Tag } from '../../../shared/components/data-display/tag/tag';
import { MetaData } from '../../../shared/components/data-display/meta-data/meta-data';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { Table } from '../../../shared/components/data-display/table/table';
import { QuotationAccordion } from '../../../shared/components/forms/quotation-accordion/quotation-accordion';
import { CommonModule } from '@angular/common';

@Component({
	selector: 'app-vendor-invoice-details',
	imports: [
		Breadcrumb,
		Tag,
		MetaData,
		Button,
		FormInput,
		DateRangePicker,
		Table,
		QuotationAccordion,
		CommonModule,
	],
	templateUrl: './vendor-invoice-details.html',
	styleUrl: './vendor-invoice-details.scss',
})
export class VendorInvoiceDetails {
	// ==================== ViewChild ====================
	@ViewChild('rangeDatepicker') rangeDatepicker: DateRangePicker;
	@ViewChild('quotationAccordionComponent') quotationAccordionComponent: QuotationAccordion;

	// ==================== Route & State Signals ====================
	projectId: WritableSignal<string | null> = signal(null);
	invoiceId: WritableSignal<string | null> = signal(null);
	projectCode: WritableSignal<string> = signal('');

	// ==================== Data Signals ====================
	data: WritableSignal<VendorInvoiceResponseModel | null> = signal(null);
	payments: VendorPaymentListingResponseModel[] = [];
	metaDataCol1: MetaDataDetails[] = [];
	metaDataCol2: MetaDataDetails[] = [];

	// ==================== UI State Signals ====================
	showFilter: WritableSignal<boolean> = signal(false);
	breadcrumbItems: BreadcrumbItemModel[] = [];
	isVoidAllowed: WritableSignal<boolean> = signal(true);
	isCreatePaymentAllowed: WritableSignal<boolean> = signal(true);
	showDiscount: FormControl = new FormControl(false);
	showTax: FormControl = new FormControl(true);
	isItemsExpanded: WritableSignal<boolean> = signal(true);
	rows: FormArray = new FormArray([]);

	// ==================== Filter & Pagination Signals ====================
	searchTerm: FormControl = new FormControl('');
	startDate: WritableSignal<Date | null> = signal(null);
	endDate: WritableSignal<Date | null> = signal(null);
	currentPage: WritableSignal<number> = signal(1);
	totalItems: WritableSignal<number> = signal(0);
	itemsPerPage: WritableSignal<number> = signal(15);
	sortBy: WritableSignal<string> = signal('PaymentDate');
	isOrderDesc: WritableSignal<boolean> = signal(true);

	// ==================== Subscriptions ====================
	routeSubscription: Subscription;
	dataSubscription: Subscription;
	searchTermSubscription: Subscription;

	// ==================== Configuration ====================
	selectedMenuItem: string = 'Payment';

	headers: TableHeader[] = [
		// {
		// 	label: 'Vendor Name',
		// 	key: 'vendorName',
		// 	type: TableColumnType.default,
		// 	sortable: true,
		// 	sortOrder: SortOrder.none,
		// },
		{
			label: 'Payment Method',
			key: 'paymentMethod',
			type: TableColumnType.enum,
			sortProperty: 'PaymentMethod',
			sortable: true,
			sortOrder: SortOrder.none,
			enumDescription: PaymentMethodDescription,
		},
		{
			label: 'Amount Paid',
			key: 'amountPaid',
			type: TableColumnType.currency,
			sortProperty: 'AmountPaid',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Payment Date',
			key: 'paymentDate',
			type: TableColumnType.date,
			sortProperty: 'PaymentDate',
			sortable: true,
			sortOrder: SortOrder.desc,
		},
	];

	actions: TableActionModel[] = [
		{ label: 'Void', icon: '', onClick: this.onVoidPayment.bind(this) },
	];

	// ==================== Template References ====================
	InvoiceStatusDescription = InvoiceStatusDescription;
	FormInputType = FormInputType;

	// ==================== Constructor ====================
	constructor(
		private paymentService: PaymentService,
		private errorService: ErrorService,
		private route: ActivatedRoute,
		private router: Router,
		private popupService: PopupService,
		private communicationService: CommunicationService,
		private projectService: ProjectService,
		private formBuilder: FormBuilder
	) {}

	// ==================== Lifecycle Hooks ====================
	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.selectedMenuItem);
		this.setupSearchFilter();

		this.routeSubscription = this.route.paramMap.subscribe((params) => {
			const projectId = params.get('projectId');
			const invoiceId = params.get('invoiceId');
			this.projectId.set(projectId);
			this.invoiceId.set(invoiceId);
			this.fetchData();
		});
	}

	ngOnDestroy() {
		this.routeSubscription?.unsubscribe();
		this.dataSubscription?.unsubscribe();
		this.searchTermSubscription?.unsubscribe();
	}

	// ==================== Data Fetching Methods ====================
	fetchData() {
		if (!this.projectId() || !this.invoiceId()) return;

		this.dataSubscription?.unsubscribe();

		const model = this.buildPaymentRequest();

		const apiCalls = [
			this.projectService.getProjectById(this.projectId()),
			this.paymentService.getVendorInvoiceById(this.projectId(), this.invoiceId()),
			this.paymentService.getAllVendorPayments(this.projectId(), this.invoiceId(), model),
		];

		this.dataSubscription = forkJoin(apiCalls).subscribe({
			next: (result) => {
				const [projectData, invoiceData, paymentData] = result as [
					ProjectDetailResponseModel,
					VendorInvoiceResponseModel,
					ListingModel<VendorPaymentListingResponseModel>
				];

				this.projectCode.set(projectData.projectCode);
				this.data.set(invoiceData);

				if (this.data().status === InvoiceStatus.Draft) {
					this.router.navigate([
						`/payments/${this.projectId()}/create-client-invoice/${this.invoiceId()}`,
					]);
				}
				this.payments = paymentData.data;

				this.totalItems.set(paymentData.totalCount);
				this.currentPage.set(paymentData.pageIndex);
				this.itemsPerPage.set(paymentData.take);

				this.metaDataCol1 = this.buildMetaDataCol1();
				this.metaDataCol2 = this.buildMetaDataCol2();

				this.updatePermissions();
				this.setupBreadcrumbs();
				this.populateData();
			},
			error: (error) => {
				const popup = this.errorService.showError(error);
				popup.result.then(() => {
					this.router.navigate(['/payments']);
				});
			},
		});
	}

	refreshPayments() {
		if (!this.projectId() || !this.invoiceId()) return;

		this.dataSubscription?.unsubscribe();

		const model = this.buildPaymentRequest();

		this.dataSubscription = this.paymentService
			.getAllVendorPayments(this.projectId(), this.invoiceId(), model)
			.subscribe({
				next: (result) => {
					this.payments = result.data;
					this.totalItems.set(result.totalCount);
					this.currentPage.set(result.pageIndex);
					this.itemsPerPage.set(result.take);
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			});
	}

	// ==================== Event Handlers ====================
	toggleFilter() {
		this.showFilter.set(!this.showFilter());
	}

	onDateRangeSelect(event: any) {
		this.startDate.set(event.fromDate);
		this.endDate.set(event.toDate);
		this.currentPage.set(1);
		this.refreshPayments();
	}

	clearFilters() {
		this.searchTerm.setValue('');
		this.startDate.set(null);
		this.endDate.set(null);
		this.rangeDatepicker.clearDate();
		this.currentPage.set(1);
		this.refreshPayments();
	}

	onPageSizeChange(newPageSize: number) {
		this.itemsPerPage.set(newPageSize);
		this.currentPage.set(1);
		this.refreshPayments();
	}

	onPageChange(newPage: number) {
		this.currentPage.set(newPage);
		this.refreshPayments();
	}

	onSortChange(header: TableHeader) {
		if (header.sortProperty === this.sortBy()) {
			this.isOrderDesc.set(header.sortOrder === SortOrder.asc ? false : true);
		} else {
			this.sortBy.set(header.sortProperty || header.key);
			this.isOrderDesc.set(false);
		}
		this.refreshPayments();
	}

	// ==================== Action Handlers ====================
	onVoid() {
		const popup = this.popupService.openCustom(VoidVendorInvoice);
		popup.componentInstance.projectId = this.projectId();
		popup.componentInstance.invoiceId = this.invoiceId();

		popup.result.then((result) => {
			if (result) {
				this.router.navigate([`/payments/${this.projectId()}`]);
			}
		});
	}

	onVoidPayment(item: VendorPaymentListingResponseModel) {
		const popup = this.popupService.openCustom(VoidVendorPayment);
		popup.componentInstance.projectId = this.projectId();
		popup.componentInstance.invoiceId = this.invoiceId();
		popup.componentInstance.paymentId = item.id;

		popup.result.then((result) => {
			if (result) {
				this.fetchData();
			}
		});
	}

	onCreatePayment() {
		this.router.navigate([
			`/payments/${this.projectId()}/vendor-invoices/${this.invoiceId()}/create-vendor-payment`,
		]);
	}

	onCancel() {
		this.redirectBack();
	}

	// ==================== Public Methods ====================
	getStatusTagColor(status: InvoiceStatus): TagColor {
		return (
			InvoiceStatusColorMapping.find((tag) => tag.label === InvoiceStatusDescription[status])
				?.color || TagColor.grey
		);
	}

	redirectBack() {
		this.router.navigate([`/payments/${this.projectId()}/client-invoices`]);
	}

	// ==================== UI Helpers ====================
	toggleItemsExpanded() {
		this.isItemsExpanded.set(!this.isItemsExpanded());
	}

	// ==================== Private Helper Methods ====================
	private setupSearchFilter() {
		this.searchTermSubscription = this.searchTerm.valueChanges
			.pipe(debounceTime(300))
			.subscribe(() => {
				this.currentPage.set(1);
				this.refreshPayments();
			});
	}

	private setupBreadcrumbs() {
		this.breadcrumbItems = [
			{ label: 'Payments', url: '/payments' },
			{
				label: this.projectCode() || 'Project Payments',
				url: `/payments/${this.projectId()}/vendor-invoices`,
			},
			{ label: `Invoice #${this.data()?.vendorInvoiceNumber || ''}`, url: '', isActive: true },
		];
	}

	private buildPaymentRequest(): GetVendorPaymentsListingRequestModel {
		return {
			projectId: this.projectId(),
			fromDate: this.startDate() ?? null,
			toDate: this.endDate() ?? null,
			keywords: this.searchTerm.value,
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			currentPage: this.currentPage(),
		};
	}

	private buildMetaDataCol1(): MetaDataDetails[] {
		return [
			{
				label: 'Project Title',
				value: this.data().projectName,
				type: TableColumnType.default,
			},
			{ label: 'Vendor Name', value: this.data().vendorName, type: TableColumnType.default },
			{ label: 'Scope of Work', value: this.data().categoryName, type: TableColumnType.default },
			{
				label: 'Invoice No',
				value: this.data().vendorInvoiceNumber,
				type: TableColumnType.default,
			},
		];
	}

	private buildMetaDataCol2(): MetaDataDetails[] {
		return [
			{ label: 'Date Invoiced', value: this.data().dateInvoiced, type: TableColumnType.date },
			{ label: 'Due Date', value: this.data().dueDate, type: TableColumnType.date },
			{
				label: 'Amt Invoiced',
				value: this.data().totalAmount,
				type: TableColumnType.currency,
			},
			{
				label: 'Outstanding Amt',
				value: this.data().outstandingAmount,
				type: TableColumnType.currency,
			},
		];
	}

	private updatePermissions() {
		const status = this.data().status;
		const isRestricted = [
			InvoiceStatus.Voided,
			InvoiceStatus.Draft,
			InvoiceStatus.FullyPaid,
		].includes(status);

		this.isVoidAllowed.set(!isRestricted);
		this.isCreatePaymentAllowed.set(!isRestricted);
	}

	private populateData() {
		for (const rowData of this.data().rows) {
			const rowFormGroup = this.formBuilder.group({
				id: [rowData.id],
				itemId: [''],
				itemName: [rowData.itemName],
				description: [rowData.itemDescription],
				isRemarkRequired: [false],
				remarks: [''],
				quantity: [rowData.quantity || 0],
				unit: [''],
				discount: [0],
				discountUnit: [''],
				rate: [rowData.rate || 0],
				tax: [rowData.taxPercentage || 0],
				isSubHeading: [false],
				subRows: this.formBuilder.array([]),
				isComplimentaryGift: [false],
				isComplimentaryGiftAllowed: [false],
				isTaxAllowed: [true],
				isRateChangeAllowed: [false],
			});

			this.rows.push(rowFormGroup);
		}
	}
}
