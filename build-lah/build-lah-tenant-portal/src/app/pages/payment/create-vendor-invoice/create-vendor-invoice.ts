import {
	ChangeDetectorRef,
	Component,
	Inject,
	PLATFORM_ID,
	signal,
	ViewChild,
	WritableSignal,
} from '@angular/core';
import { CommunicationService } from '../../../core/services/communication.service';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PaymentService } from '../../../core/services/api/payment.service';
import { ErrorService } from '../../../core/services/error.service';
import {
	CreateVendorInvoiceRequestModel,
	UpdateVendorInvoiceRequestModel,
	VendorInvoiceResponseModel,
	VendorInvoiceRowRequestModel,
} from '../../../core/models/payment/payment-model';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, Subscription } from 'rxjs';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import { VendorSupplierService } from '../../../core/services/api/vendor-supplier.service';
import { InventoryService } from '../../../core/services/api/inventory.service';
import {
	GetInventoryItemResponseModel,
	ItemUnitResponseModel,
} from '../../../core/models/inventory/inventory-model';
import { GetVendorSupplierListingResponseModel } from '../../../core/models/vendor-supplier/vendor-supplier-model';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { ProjectDetailResponseModel } from '../../../core/models/project/project-model';
import { ProjectService } from '../../../core/services/api/project.service';
import { QuotationAccordion } from '../../../shared/components/forms/quotation-accordion/quotation-accordion';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { InvoiceStatus } from '../../../core/models/payment/enum';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { PopupService } from '../../../shared/services/popup.service';
import { FormInputType } from '../../../core/models/ui/enum';
import { AttachmentResponseModel } from '../../../core/models/attachment/attachment-model';
import { AttachmentService } from '../../../core/services/api/attachment.service';
import { AllFileFormat } from '../../../core/constants/general.constants';

@Component({
	selector: 'app-create-vendor-invoice',
	imports: [Breadcrumb, ReactiveFormsModule, FormInput, QuotationAccordion, CommonModule, Button],
	templateUrl: './create-vendor-invoice.html',
	styleUrl: './create-vendor-invoice.scss',
})
export class CreateVendorInvoice {
	// ==================== ViewChild ====================
	@ViewChild('quotationAccordionComponent') quotationAccordionComponent: QuotationAccordion;

	// ==================== Route & State ====================
	selectedMenuItem: string = 'Payment';
	projectId: WritableSignal<string | null> = signal(null);
	invoiceId: WritableSignal<string | null> = signal(null);
	project: WritableSignal<ProjectDetailResponseModel | null> = signal(null);
	currentInvoice: WritableSignal<VendorInvoiceResponseModel | null> = signal(null);

	// ==================== Form ====================
	form: FormGroup;
	dateInvoicedPatchDate: Date | null = null;
	dueDatePatchDate: Date | null = null;
	vendorPatchIndex: number | null = null;
	categoryPatchIndex: number | null = null;
	existingFiles: AttachmentResponseModel[] = [];

	// ==================== UI State ====================
	isSaveAsDraftLoading: boolean = false;
	isSaveLoading: boolean = false;
	isSubmitLoading: boolean = false;
	showFormError: boolean = false;
	isLoading: boolean = false;
	isSaveAsDraftAllowed: WritableSignal<boolean> = signal(false);
	isSaveAllowed: WritableSignal<boolean> = signal(false);
	isSubmitAllowed: WritableSignal<boolean> = signal(false);
	isItemsExpanded: WritableSignal<boolean> = signal(true);
	acceptedFileTypes: string = AllFileFormat.join(',');

	// ==================== Dropdowns ====================
	categoryDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal([]);
	vendorDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal([]);
	projectDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal([]);
	itemDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal([]);
	itemUnitDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal([]);
	unitDropdownOptions: DropdownMenuOption[] = [
		{ label: '%', value: 'percentage' },
		{ label: 'MYR', value: 'amount' },
	];

	// ==================== Data Maps ====================
	itemMap: Map<string, GetInventoryItemResponseModel> = new Map();

	// ==================== Breadcrumbs ====================
	breadcrumbItems: BreadcrumbItemModel[] = [];

	// ==================== Subscriptions ====================
	routeSubscription: Subscription;
	vendorIdSubscription: Subscription;

	// ==================== Reassigned Variables ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	// ==================== Computed Properties ====================
	get isAnyOperationInProgress(): boolean {
		return this.isSaveAsDraftLoading || this.isSaveLoading || this.isSubmitLoading;
	}

	constructor(
		private communicationService: CommunicationService,
		private paymentService: PaymentService,
		private errorService: ErrorService,
		private route: ActivatedRoute,
		private formBuilder: FormBuilder,
		private vendorService: VendorSupplierService,
		private inventoryService: InventoryService,
		private projectService: ProjectService,
		private cdr: ChangeDetectorRef,
		private router: Router,
		private popupService: PopupService,
		private attachmentService: AttachmentService,
		@Inject(PLATFORM_ID) private platformId: Object
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.selectedMenuItem);

		if (isPlatformBrowser(this.platformId)) {
			this.routeSubscription = this.route.paramMap.subscribe((params) => {
				this.projectId.set(params.get('projectId'));
				this.invoiceId.set(params.get('invoiceId'));

				if (!this.invoiceId()) {
					this.isSaveAsDraftAllowed.set(true);
				}

				this.initialize();
			});
		}
	}

	ngOnDestroy() {
		this.routeSubscription?.unsubscribe();
		this.vendorIdSubscription?.unsubscribe();
	}

	// ==================== Initialization ====================
	initialize() {
		this.setupForm();

		this.fetchDropdowns();

		if (!this.projectId()) {
			this.fetchProjects();
		} else {
			this.form.get('projectId').setValue(this.projectId());
			this.form.get('projectId').disable();

			this.fetchProject();
		}

		if (this.projectId() && this.invoiceId()) {
			this.fetchInvoice();
			this.form.get('invoiceId').setValue(this.invoiceId());
			this.form.get('invoiceId').disable();
			this.form.get('invoiceAttachment').removeValidators(Validators.required);
			this.form.get('invoiceAttachment').updateValueAndValidity();
		}

		this.setupBreadcrumbs();
	}

	// ==================== Data Fetching ====================
	fetchDropdowns() {
		const apiCalls = [
			this.vendorService.getAllVendorSuppliers(),
			this.inventoryService.getAllInventoryItems(),
			this.inventoryService.getItemUnits(),
		];

		forkJoin(apiCalls).subscribe({
			next: (result) => {
				let [vendorData, itemData, itemUnitData] = result as [
					GetVendorSupplierListingResponseModel[],
					GetInventoryItemResponseModel[],
					ItemUnitResponseModel[]
				];

				this.vendorDropdownOptions.set(
					vendorData.map((vendor) => {
						return {
							label: vendor.companyName,
							value: vendor.id,
						};
					})
				);

				this.itemDropdownOptions.set(
					itemData.map((item) => {
						return {
							label: item.name,
							value: item.id,
						};
					})
				);

				this.itemMap = new Map(itemData.map((item) => [item.id, item]));

				this.itemUnitDropdownOptions.set(
					itemUnitData.map((unit) => {
						return {
							label: unit.unitName,
							value: unit.id,
						};
					})
				);

				this.cdr.detectChanges();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	fetchProjects() {
		this.projectService.getAllProjects({ canCreateInvoice: true }).subscribe({
			next: (response) => {
				this.projectDropdownOptions.set(
					response.map((project) => {
						return {
							label: project.projectName,
							value: project.id,
						};
					})
				);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	fetchProject() {
		this.projectService.getProjectById(this.projectId()).subscribe({
			next: (project: ProjectDetailResponseModel) => {
				this.project.set(project);

				this.setupBreadcrumbs();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	fetchInvoice() {
		this.paymentService.getVendorInvoiceById(this.projectId(), this.invoiceId()).subscribe({
			next: (response) => {
				this.currentInvoice.set(response);

				if (this.currentInvoice()) {
					this.isSaveAllowed.set(this.currentInvoice().status === InvoiceStatus.Draft);
					this.isSubmitAllowed.set(this.currentInvoice().status === InvoiceStatus.Draft);
				}

				if (this.currentInvoice().projectId !== this.projectId()) {
					const popup = this.errorService.showError('Invalid invoice');
					popup.result.then(() => {
						this.router.navigate(['/payments']);
					});
					return;
				}
				this.populateForm();
			},
			error: (error) => {
				this.errorService.showError(error);
				this.redirectBack();
			},
		});
	}

	// ==================== Action Handlers ====================
	onCancel() {
		if (this.projectId()) {
			this.router.navigate(['/payments', this.projectId()]);
		} else {
			this.router.navigate(['/payments']);
		}
	}

	onSaveAsDraft() {
		if (this.isAnyOperationInProgress) return;

		if (!this.validateForm()) return;

		this.isSaveAsDraftLoading = true;

		const rows: VendorInvoiceRowRequestModel[] = this.form.get('rows')?.value.map((row, index) => ({
			rowNumber: index + 1,
			itemName: row.itemName,
			itemDescription: row.description,
			quantity: this.safeNumber(row.quantity),
			rate: this.safeNumber(row.rate),
			taxPercentage: this.safeNumber(row.tax),
			rowAmount:
				this.safeNumber(row.quantity) *
				this.safeNumber(row.rate) *
				(1 + this.safeNumber(row.tax) / 100),
		}));

		const model: CreateVendorInvoiceRequestModel = {
			vendorId: this.form.get('vendorId')?.value,
			categoryId: this.form.get('categoryId')?.value,
			dateInvoiced: this.form.get('dateInvoiced')?.value,
			dueDate: this.form.get('dueDate')?.value,
			lumpSumDiscountPercentage:
				this.form.get('totalDiscountUnit')?.value === 'percentage'
					? this.safeNumber(this.form.get('totalDiscount')?.value)
					: null,
			lumpSumDiscountAmount:
				this.form.get('totalDiscountUnit')?.value === 'amount'
					? this.safeNumber(this.form.get('totalDiscount')?.value)
					: null,
			remarks: this.form.get('remarks')?.value,
			invoiceAttachment: this.form.get('invoiceAttachment')?.value,
			saveAsDraft: true,
			rows: rows,
		};

		this.paymentService
			.createVendorInvoice(this.form.get('projectId')?.value, model)
			.subscribe({
				next: (response) => {
					const popup = this.popupService.open({
						title: 'Success',
						message: 'Invoice saved successfully.',
					});
					popup.result.then(() => {
						this.router.navigate([
							'/payments',
							this.form.get('projectId')?.value,
							'create-vendor-invoice',
							response.id,
						]);
					});
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isSaveAsDraftLoading = false;
				this.cdr.detectChanges();
			});
	}

	onSave() {
		if (this.isAnyOperationInProgress) return;

		if (!this.validateForm()) return;

		this.isSaveLoading = true;

		const rows: VendorInvoiceRowRequestModel[] = this.form.get('rows')?.value.map((row, index) => ({
			rowNumber: index + 1,
			itemName: row.itemName,
			itemDescription: row.description,
			quantity: Number(row.quantity),
			rate: Number(row.rate),
			taxPercentage: Number(row.tax) ?? 0,
			rowAmount: Number(row.quantity) * Number(row.rate) * (1 + (Number(row.tax) ?? 0) / 100),
		}));

		const model: UpdateVendorInvoiceRequestModel = {
			vendorInvoiceId: this.invoiceId(),
			categoryId: this.form.get('categoryId')?.value,
			dateInvoiced: this.form.get('dateInvoiced')?.value,
			dueDate: this.form.get('dueDate')?.value,
			lumpSumDiscountPercentage:
				this.form.get('totalDiscountUnit')?.value === 'percentage'
					? Number(this.form.get('totalDiscount')?.value)
					: null,
			lumpSumDiscountAmount:
				this.form.get('totalDiscountUnit')?.value === 'amount'
					? Number(this.form.get('totalDiscount')?.value)
					: null,
			remarks: this.form.get('remarks')?.value,
			invoiceAttachment: this.form.get('invoiceAttachment')?.value,
			rows: rows,
		};

		this.paymentService
			.updateVendorInvoice(
				this.form.get('projectId')?.value,
				this.form.get('invoiceId')?.value,
				model
			)
			.subscribe({
				next: (response) => {
					const popup = this.popupService.open({
						title: 'Success',
						message: 'Invoice saved successfully.',
					});
					popup.result.then(() => {
						this.router.navigate([
							'/payments',
							this.form.get('projectId')?.value,
							'create-vendor-invoice',
							response.id,
						]);
					});
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isSaveLoading = false;
				this.cdr.detectChanges();
			});
	}

	onSubmit() {
		if (this.isAnyOperationInProgress) return;

		if (!this.validateForm()) return;

		this.isSubmitLoading = true;

		this.paymentService
			.issueVendorInvoice(this.form.get('projectId')?.value, this.form.get('invoiceId')?.value)
			.subscribe({
				next: (response) => {
					const popup = this.popupService.open({
						title: 'Success',
						message: 'Invoice saved successfully.',
					});
					popup.result.then(() => {
						this.router.navigate([
							'/payments',
							this.form.get('projectId')?.value,
							'vendor-invoices',
							response.id,
						]);
					});
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isSubmitLoading = false;
				this.cdr.detectChanges();
			});
	}

	// ==================== UI Helpers ====================
	toggleItemsExpanded() {
		this.isItemsExpanded.set(!this.isItemsExpanded());
	}

	getRowsFormArray() {
		return this.form.get('rows') as FormArray;
	}

	getSubTotalAmount(): number {
		let final = 0;
		let rows = this.getRowsFormArray();
		rows.controls.forEach((item) => {
			if (item.get('isSubHeading')?.value) {
				return;
			}

			const quantity = Number(item.get('quantity')?.value) || 0;
			const rate = Number(item.get('rate')?.value) || 0;
			let itemTotal = quantity * rate;
			const discount = Number(item.get('discount')?.value) || 0;
			itemTotal -= discount;
			const tax = Number(item.get('tax')?.value) || 0;
			itemTotal += (tax * itemTotal) / 100;

			final += itemTotal;
		});
		return parseFloat(final.toFixed(2));
	}

	getFinalAmount(): number {
		const discountAmount = Number(this.form.get('totalDiscount')?.value) || 0;
		const discountUnit = this.form.get('totalDiscountUnit')?.value || 'percentage';

		let final = this.getSubTotalAmount();

		if (discountUnit === 'percentage') {
			final -= (discountAmount / 100) * final;
		} else {
			final -= discountAmount;
		}

		return parseFloat(final.toFixed(2));
	}

	// ==================== Private Helper Methods ====================
	private setupForm() {
		this.form = this.formBuilder.group({
			projectId: ['', [Validators.required]],
			invoiceId: [''],
			vendorId: ['', [Validators.required]],
			categoryId: ['', [Validators.required]],
			dateInvoiced: ['', [Validators.required]],
			dueDate: ['', [Validators.required]],
			showDiscount: [false],
			showTax: [true],
			totalDiscount: [0],
			totalDiscountUnit: ['percentage', [Validators.required]],
			remarks: ['', [Validators.required]],
			invoiceAttachment: [null, [Validators.required]],
			rows: this.formBuilder.array([]),
		});

		this.vendorIdSubscription = this.form.get('vendorId').valueChanges.subscribe((vendorId) => {
			if (!vendorId || vendorId == '') {
				return;
			}
			this.refreshCategoryDropdown();
		});
	}

	private setupBreadcrumbs() {
		if (this.projectId()) {
			this.breadcrumbItems = [
				{ label: 'Payments', url: '/payments' },
				{ label: this.project().projectCode, url: `/payments/${this.projectId()}/vendor-invoices` },
				{ label: 'Create Vendor Invoice', url: null, isActive: true },
			];
		} else {
			this.breadcrumbItems = [
				{ label: 'Payments', url: '/payments' },
				{ label: 'Create Vendor Invoice', url: null, isActive: true },
			];
		}
	}

	private populateForm() {
		this.dateInvoicedPatchDate = new Date(this.currentInvoice().dateInvoiced);
		this.dueDatePatchDate = new Date(this.currentInvoice().dueDate);

		this.form.get('dateInvoiced')?.setValue(this.currentInvoice().dateInvoiced);
		this.form.get('dueDate')?.setValue(this.currentInvoice().dueDate);

		this.form.get('remarks')?.setValue(this.currentInvoice().remarks);
		this.form.get('vendorId')?.setValue(this.currentInvoice().vendorId);
		this.vendorPatchIndex = this.vendorDropdownOptions().findIndex(
			(option) => option.value === this.currentInvoice().vendorId
		);

		if (this.currentInvoice().discountPercentage !== null) {
			this.form.get('totalDiscount')?.setValue(this.currentInvoice().discountPercentage);
			this.form.get('totalDiscountUnit')?.setValue('percentage');
		} else {
			this.form.get('totalDiscount')?.setValue(this.currentInvoice().discountAmount);
			this.form.get('totalDiscountUnit')?.setValue('amount');
		}

		this.refreshCategoryDropdown();

		for (const rowData of this.currentInvoice().rows) {
			const rowFormGroup = this.formBuilder.group({
				id: [rowData.id],
				itemId: [''],
				itemName: [rowData.itemName, [Validators.required]],
				description: [rowData.itemDescription, [Validators.required]],
				isRemarkRequired: [false],
				remarks: [''],
				quantity: [rowData.quantity || 0, [Validators.required]],
				unit: [''],
				discount: [0],
				discountUnit: [''],
				rate: [rowData.rate || 0, [Validators.required]],
				tax: [rowData.taxPercentage || 0],
				isSubHeading: [false],
				subRows: this.formBuilder.array([]),
				isComplimentaryGift: [false],
				isComplimentaryGiftAllowed: [false],
				isTaxAllowed: [true],
				isRateChangeAllowed: [false],
			});

			(this.form.get('rows') as FormArray).push(rowFormGroup);
		}

		if (this.currentInvoice().attachmentId) {
			this.attachmentService.getAttachmentById(this.currentInvoice().attachmentId).subscribe({
				next: (attachment) => {
					this.existingFiles = [attachment];
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			});
		}

		this.cdr.detectChanges();
	}

	private safeNumber(value: any): number {
		const n = Number(value);
		return isNaN(n) ? 0 : n;
	}

	private redirectBack() {
		if (this.projectId()) {
			this.router.navigate(['/payments', this.projectId(), 'vendor-invoices']);
		} else {
			this.router.navigate(['/payments']);
		}
	}

	private validateForm(): boolean {
		this.form.markAllAsTouched();

		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return false;
		}

		return true;
	}

	private refreshCategoryDropdown() {
		this.vendorService.getVendorCategories(this.form.get('vendorId')?.value).subscribe({
			next: (response) => {
				this.form.get('categoryId')?.setValue(null);
				this.categoryDropdownOptions.set(
					response.map((category) => ({
						label: category.name,
						value: category.id,
					}))
				);

				if (this.currentInvoice()) {
					this.categoryPatchIndex = this.categoryDropdownOptions().findIndex(
						(option) => option.value === this.currentInvoice().categoryId
					);

					this.form.get('categoryId')?.setValue(this.currentInvoice().categoryId);
				}
			},
		});
	}
}
