import {
	ChangeDetectorRef,
	Component,
	ElementRef,
	HostListener,
	Inject,
	PLATFORM_ID,
	signal,
	ViewChild,
	WritableSignal,
} from '@angular/core';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { filter, forkJoin, Subscription, take } from 'rxjs';
import { LeadService } from '../../../core/services/api/lead.service';
import { ErrorService, scrollToFirstError } from '../../../core/services/error.service';
import {
	GetLeadListingResponseModel,
	GetLeadResponseModel,
} from '../../../core/models/lead/lead-model';
import {
	FormArray,
	FormBuilder,
	FormGroup,
	FormsModule,
	ReactiveFormsModule,
	Validators,
} from '@angular/forms';
import {
	CreateOrUpdateQuotationRequestModel,
	GetQuotationResponseModel,
} from '../../../core/models/project/project-model';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { CommunicationService } from '../../../core/services/communication.service';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { PaymentService } from '../../../core/services/api/payment.service';
import {
	PaymentTermResponseModel,
	PaymentTermStageResponseModel,
} from '../../../core/models/payment/payment-model';
import { PercentagePipe } from '../../../core/pipes/percentage-pipe';
import { ProjectService } from '../../../core/services/api/project.service';
import { QuotationStatus } from '../../../core/models/project/enum';
import { PopupService } from '../../../shared/services/popup.service';
import { ConfirmHideDiscount } from '../../../shared/components/forms/confirm-hide-discount/confirm-hide-discount';
import { ConfirmHideTax } from '../../../shared/components/forms/confirm-hide-tax/confirm-hide-tax';
import { QuotationForm } from '../../../shared/components/forms/quotation-form/quotation-form';
import { FormInputType } from '../../../core/models/ui/enum';

@Component({
	selector: 'app-add-quotation',
	imports: [
		Breadcrumb,
		ReactiveFormsModule,
		FormInput,
		NgbDropdownModule,
		CommonModule,
		FormsModule,
		Button,
		PercentagePipe,
		QuotationForm,
	],
	templateUrl: './add-quotation.html',
	styleUrl: './add-quotation.scss',
})
export class AddQuotation {
	// ==================== ViewChild ====================
	@ViewChild('quotationForm') quotationForm: ElementRef;
	@ViewChild('quotationFormComponent') quotationFormComponent: QuotationForm;

	// ==================== Route & State ====================
	protected activeMenuItem = 'Lead & Quotation';
	leadId: WritableSignal<string> = signal(null);
	quotationId: string | null = null;
	data: WritableSignal<GetLeadResponseModel> = signal({} as GetLeadResponseModel);
	currentQuotation: GetQuotationResponseModel | null = null;
	leadMap: Map<string, GetLeadListingResponseModel> = new Map();

	// ==================== Form ====================
	form: WritableSignal<FormGroup> = signal(null);

	// ==================== UI State ====================
	breadcrumbItems: WritableSignal<BreadcrumbItemModel[]> = signal([]);
	showFormError: boolean = false;
	canDeactivateFlag: boolean = false;
	isSaveAsNewRevisionLoading: boolean = false;
	isSubmitForApprovalLoading: boolean = false;
	isSaveLoading: boolean = false;
	isSubmitAllowed: WritableSignal<boolean> = signal(true);
	isSaveAllowed: WritableSignal<boolean> = signal(true);
	isNewRevisionAllowed: WritableSignal<boolean> = signal(true);

	// ==================== Dropdown ====================
	userDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal([]);
	paymentTermDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal([]);
	paymentTerms: PaymentTermResponseModel[] = [];
	paymentTermPatchIndex: number = -1;

	// ==================== Subscriptions ====================
	routeSubscription: Subscription;
	dataSubscription: Subscription;
	showDiscountSubscription: Subscription;
	showTaxSubscription: Subscription;

	// ==================== Reassigned Variables ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(
		private route: ActivatedRoute,
		private leadService: LeadService,
		private errorService: ErrorService,
		private formBuilder: FormBuilder,
		private communicationService: CommunicationService,
		private paymentService: PaymentService,
		private projectService: ProjectService,
		private router: Router,
		private popupService: PopupService,
		private cdr: ChangeDetectorRef,
		@Inject(PLATFORM_ID) private platformId: Object
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.setupForm();
		this.communicationService.passCurrentMenuItem(this.activeMenuItem);
	}

	ngAfterViewInit() {
		if (isPlatformBrowser(this.platformId)) {
			this.routeSubscription = this.route.paramMap.subscribe((params) => {
				this.leadId.set(params.get('id'));
				this.quotationId = params.get('quotationId');

				if (this.leadId()) {
					this.form().get('leadId')?.setValue(this.leadId());
					this.form().get('leadId')?.disable();
				}
				this.fetchData();
			});
		}
	}

	ngOnDestroy() {
		this.routeSubscription?.unsubscribe();
		this.dataSubscription?.unsubscribe();
		this.showDiscountSubscription?.unsubscribe();
		this.showTaxSubscription?.unsubscribe();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		// this.dataSubscription?.unsubscribe();

		const apiCalls: any = [this.paymentService.getPaymentTerms()];

		if (this.leadId()) {
			apiCalls.push(this.leadService.getLeadById(this.leadId()));
		} else {
			apiCalls.push(this.leadService.getAllActiveLeads());
		}

		if (this.quotationId) {
			apiCalls.push(this.projectService.getQuotationById(this.quotationId));
		}

		this.dataSubscription = forkJoin(apiCalls).subscribe({
			next: (results: any) => {
				const { paymentTermData, leadData, leadList, quotationData } =
					this.parseApiResults(results);

				this.setupPaymentTerms(paymentTermData);

				if (this.leadId() && leadData) {
					this.data.set(leadData);
				}

				if (!this.leadId() && leadList) {
					this.setupLeadDropdown(leadList);
				}

				this.currentQuotation = quotationData || null;
				this.updatePermissions();
				this.populateFormWithQuotationData();
				this.setupBreadcrumbs();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Private Helper Methods ====================

	// ==================== Action Handlers ====================
	saveAsNewRevision() {
		if (!this.isNewRevisionAllowed) return;

		if (!this.validateForm()) return;

		this.isSaveAsNewRevisionLoading = true;
		const model = this.generateModelForSubmission();

		this.projectService
			.createQuotation(model)
			.subscribe({
				next: (response) => {
					this.handleSaveSuccess(
						'Quotation saved as new revision successfully.',
						response.quotationId
					);
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isSaveAsNewRevisionLoading = false;
			});
	}

	saveAsDraft() {
		if (!this.isSaveAllowed) return;

		if (!this.validateForm()) return;

		this.isSaveLoading = true;
		const model = this.generateModelForSubmission();

		if (this.quotationId && this.currentQuotation) {
			this.updateExistingQuotation(model);
		} else {
			this.createNewQuotation(model);
		}
	}

	onSubmit() {
		if (!this.isSubmitAllowed) return;

		if (!this.validateForm()) return;

		this.isSubmitForApprovalLoading = true;

		this.projectService
			.submitQuotationById(this.quotationId)
			.subscribe({
				next: () => {
					const popup = this.popupService.open({
						title: 'Success',
						message: 'Quotation submitted for client approval.',
					});
					popup.result.then(() => {
						this.canDeactivateFlag = true;
						this.form().markAsUntouched();
						this.router.navigate([
							'/leads-quotations',
							this.form().get('leadId')?.value,
							'quotations',
							this.quotationId,
						]);
					});
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isSubmitForApprovalLoading = false;
			});
	}

	// ==================== UI Helpers ====================
	getPaymentTerms(): PaymentTermStageResponseModel[] {
		const paymentTermId = this.form().get('paymentTermId')?.value;
		if (!paymentTermId) return [];

		const selectedTerm = this.paymentTerms.find((term) => term.id === paymentTermId);
		return selectedTerm?.stages || [];
	}

	getBudget(): number | null {
		if (this.leadId() && this.data()) {
			return this.data().budget;
		}

		const leadIdValue = this.form().get('leadId')?.value;
		if (leadIdValue) {
			return this.leadMap.get(leadIdValue)?.budget || null;
		}

		return null;
	}

	getPropertyName(): string | null {
		if (this.leadId() && this.data()) {
			return this.data().property?.propertyName;
		}

		const leadIdValue = this.form().get('leadId')?.value;
		if (leadIdValue) {
			return this.leadMap.get(leadIdValue)?.propertyName || null;
		}

		return null;
	}

	getOptionalRowsFormArray(): FormArray {
		return this.form().get('optionalItems') as FormArray;
	}

	// ==================== Calculation Methods ====================
	getItemTotalAmount(row: FormGroup): number {
		const quantity = Number(row.get('quantity')?.value) || 0;
		const rate = Number(row.get('rate')?.value) || 0;
		let total = quantity * rate;

		if (this.form().get('showDiscount')?.value) {
			total = this.applyDiscount(total, row);
		}

		if (this.form().get('showTax')?.value) {
			const tax = Number(row.get('tax')?.value) || 0;
			total += (tax * total) / 100;
		}

		return parseFloat(total.toFixed(2));
	}

	getTotalAmount(): number {
		let total = 0;
		const categories = this.form().get('categories') as FormArray;

		categories?.controls?.forEach((category) => {
			const rows = category.get('rows') as FormArray;
			rows?.controls?.forEach((item) => {
				total += this.calculateItemBasicTotal(item);
				const subRows = item.get('subRows') as FormArray;
				subRows?.controls?.forEach((subItem) => {
					total += this.calculateItemBasicTotal(subItem);
				});
			});
		});

		return parseFloat(total.toFixed(2));
	}

	getTotalDiscountAmount(): number {
		let totalDiscount = 0;
		const categories = this.form().get('categories') as FormArray;

		categories?.controls?.forEach((category) => {
			const rows = category.get('rows') as FormArray;
			rows?.controls?.forEach((item) => {
				if (!item.get('isSubHeading')?.value) {
					totalDiscount += this.calculateItemDiscount(item);
					const subRows = item.get('subRows') as FormArray;
					subRows?.controls?.forEach((subItem) => {
						totalDiscount += this.calculateItemDiscount(subItem);
					});
				}
			});
		});

		return parseFloat(totalDiscount.toFixed(2));
	}

	getTotalTaxAmount(): number {
		let totalTax = 0;
		const categories = this.form().get('categories') as FormArray;

		categories?.controls?.forEach((category) => {
			const rows = category.get('rows') as FormArray;
			rows?.controls?.forEach((item) => {
				if (!item.get('isSubHeading')?.value) {
					totalTax += this.calculateItemTax(item);
					const subRows = item.get('subRows') as FormArray;
					subRows?.controls?.forEach((subItem) => {
						totalTax += this.calculateItemTax(subItem);
					});
				}
			});
		});

		return parseFloat(totalTax.toFixed(2));
	}

	getTotalComplimentaryAmount(): number {
		let totalComplimentary = 0;
		const categories = this.form().get('categories') as FormArray;

		categories?.controls?.forEach((category) => {
			const rows = category.get('rows') as FormArray;
			rows?.controls?.forEach((item) => {
				if (!item.get('isSubHeading')?.value && item.get('isComplimentaryGift')?.value) {
					totalComplimentary += this.calculateItemBasicTotal(item);
					const subRows = item.get('subRows') as FormArray;
					subRows?.controls?.forEach((subItem) => {
						if (subItem.get('isComplimentaryGift')?.value) {
							totalComplimentary += this.calculateItemBasicTotal(subItem);
						}
					});
				}
			});
		});

		return parseFloat(totalComplimentary.toFixed(2));
	}

	getFinalAmount(): number {
		const totalAmount = this.getTotalAmount();
		const totalTax = this.getTotalTaxAmount();
		const totalDiscount = this.getTotalDiscountAmount();
		const totalComplimentary = this.getTotalComplimentaryAmount();

		let final = totalAmount + totalTax - totalDiscount - totalComplimentary;
		final -= this.calculateLumpSumDiscount(totalAmount);

		return parseFloat(final.toFixed(2));
	}

	getSummaryTotalDiscount(): number {
		const totalDiscount = this.getTotalDiscountAmount();
		const totalAmount = this.getTotalAmount();
		return parseFloat((totalDiscount + this.calculateLumpSumDiscount(totalAmount)).toFixed(2));
	}

	generateModelForSubmission(): CreateOrUpdateQuotationRequestModel {
		const model: CreateOrUpdateQuotationRequestModel = {
			quotationNo: this.currentQuotation?.quotationNo,
			leadId: this.form().get('leadId')?.value,
			date: new Date(),
			remarks: this.form().get('remarks')?.value,
			paymentTermId: this.form().get('paymentTermId')?.value,
			totalDiscountAmount:
				this.form().get('totalDiscountUnit')?.value === 'amount'
					? this.form().get('totalDiscount')?.value
					: null,
			totalDiscountPercentage:
				this.form().get('totalDiscountUnit')?.value === 'percentage'
					? this.form().get('totalDiscount')?.value
					: null,
			totalAmount: this.getTotalAmount(),
			rows: [],
		};

		this.addCategoryRowsToModel(model);
		this.addOptionalRowsToModel(model);

		return model;
	}

	// ==================== Private Helper Methods ====================
	private setupForm() {
		this.form.set(
			this.formBuilder.group({
				showDiscount: [true],
				showTax: [true],
				leadId: ['', [Validators.required]],
				paymentTermId: ['', [Validators.required]],
				bankDetailsId: [''],
				totalDiscount: [0],
				totalDiscountUnit: ['percentage', [Validators.required]],
				categories: this.formBuilder.array([]),
				showOptional: [false],
				optionalItems: this.formBuilder.array([]),
				remarks: [''],
			})
		);

		this.setupDiscountSubscription();
		this.setupTaxSubscription();
	}

	private populateFormWithQuotationData() {
		if (!this.currentQuotation) return;

		const quotation = this.currentQuotation;

		this.form().get('leadId').setValue(quotation.leadId);
		this.form().get('paymentTermId').setValue(quotation.paymentTermId);
		this.quotationFormComponent.categoriesLoaded$
			.pipe(
				filter((loaded) => loaded),
				take(1)
			)
			.subscribe(() => {
				this.quotationFormComponent.populateFormDataWithQuotationData(quotation);
			});

		const paymentTermIndex = this.paymentTerms.findIndex(
			(term) => term.id === quotation.paymentTermId
		);
		if (paymentTermIndex !== -1) {
			this.paymentTermPatchIndex = paymentTermIndex;
		}
	}

	private parseApiResults(results: any) {
		let paymentTermData, leadData, leadList, quotationData;

		if (this.leadId() && this.quotationId) {
			[paymentTermData, leadData, quotationData] = results;
		} else if (this.leadId() && !this.quotationId) {
			[paymentTermData, leadData] = results;
		} else if (!this.leadId() && this.quotationId) {
			[paymentTermData, leadList, quotationData] = results;
		} else {
			[paymentTermData, leadList] = results;
		}

		return { paymentTermData, leadData, leadList, quotationData };
	}

	private setupPaymentTerms(paymentTermData: PaymentTermResponseModel[]) {
		this.paymentTermDropdownOptions.set(
			paymentTermData.map((term) => ({
				label: term.name,
				value: term.id,
			}))
		);

		this.paymentTerms = paymentTermData;

		if (!this.currentQuotation && this.paymentTerms.some((term) => term.isDefault)) {
			const defaultTerm = this.paymentTerms.find((term) => term.isDefault);
			if (defaultTerm) {
				this.form().get('paymentTermId')?.setValue(defaultTerm.id);
				this.paymentTermPatchIndex = this.paymentTerms.findIndex((term) => term.isDefault);
			}
		}
	}

	private setupLeadDropdown(leadList: GetLeadListingResponseModel[]) {
		this.userDropdownOptions.set(
			leadList.map((lead) => ({
				label: lead.clientName,
				value: lead.id,
			}))
		);

		this.leadMap = new Map(leadList.map((lead) => [lead.id, lead]));
	}

	private updatePermissions() {
		if (this.currentQuotation?.status === QuotationStatus.Submitted) {
			this.isSubmitAllowed.set(false);
			this.isSaveAllowed.set(false);
		}

		if (!this.currentQuotation) {
			this.isNewRevisionAllowed.set(false);
			this.isSubmitAllowed.set(false);
		}
	}

	private setupBreadcrumbs() {
		if (this.leadId()) {
			this.breadcrumbItems.set([
				{ label: 'Leads & Quotations', url: '/leads-quotations' },
				{ label: this.data().client.name, url: `/leads-quotations/${this.leadId()}` },
				{ label: 'Quotation', url: '', isActive: true },
			]);
		} else {
			this.breadcrumbItems.set([
				{ label: 'Leads & Quotations', url: '/leads-quotations' },
				{ label: 'Quotation', url: '', isActive: true },
			]);
		}
	}

	private setupDiscountSubscription() {
		this.showDiscountSubscription = this.form()
			.get('showDiscount')
			?.valueChanges.subscribe((value: boolean) => {
				if (!value) {
					this.popupService.openCustom(ConfirmHideDiscount).result.then((result) => {
						if (!result) {
							this.form().get('showDiscount')?.setValue(true, { emitEvent: false });
						}
					});
				}
			});
	}

	private setupTaxSubscription() {
		this.showTaxSubscription = this.form()
			.get('showTax')
			?.valueChanges.subscribe((value: boolean) => {
				if (!value) {
					this.popupService.openCustom(ConfirmHideTax).result.then((result) => {
						if (!result) {
							this.form().get('showTax')?.setValue(true, { emitEvent: false });
						}
					});
				}
			});
	}

	private validateForm(): boolean {
		this.form().markAllAsTouched();
		if (this.form().invalid) {
			this.showFormError = true;
			this.form().markAllAsDirty();
			scrollToFirstError(this.quotationForm.nativeElement);
			return false;
		}
		return true;
	}

	private handleSaveSuccess(message: string, quotationId?: string) {
		const popup = this.popupService.open({
			title: 'Success',
			message,
		});

		popup.result.then(() => {
			this.canDeactivateFlag = true;
			this.form().markAsUntouched();
			if (quotationId) {
				this.router.navigate([
					'/leads-quotations',
					this.form().get('leadId')?.value,
					'add-quotation',
					quotationId,
				]);
			} else {
				window.location.reload();
			}
		});
	}

	private updateExistingQuotation(model: CreateOrUpdateQuotationRequestModel) {
		this.projectService
			.updateQuotationById(this.quotationId, model)
			.subscribe({
				next: () => {
					this.handleSaveSuccess('Quotation saved successfully.');
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isSaveLoading = false;
			});
	}

	private createNewQuotation(model: CreateOrUpdateQuotationRequestModel) {
		this.projectService
			.createQuotation(model)
			.subscribe({
				next: (response) => {
					this.handleSaveSuccess('Quotation created successfully.', response.quotationId);
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isSaveLoading = false;
			});
	}

	private calculateItemBasicTotal(item: any): number {
		const quantity = Number(item.get('quantity')?.value) || 0;
		const rate = Number(item.get('rate')?.value) || 0;
		return quantity * rate;
	}

	private applyDiscount(total: number, row: FormGroup): number {
		const discount = Number(row.get('discount')?.value) || 0;
		const discountUnit = row.get('discountUnit')?.value;

		if (discountUnit === 'amount') {
			return total - discount;
		} else if (discountUnit === 'percentage') {
			return total - (discount * total) / 100;
		}
		return total;
	}

	private calculateItemDiscount(item: any): number {
		if (!this.form().get('showDiscount')?.value) return 0;

		const itemTotal = this.calculateItemBasicTotal(item);
		const discount = Number(item.get('discount')?.value) || 0;
		const discountUnit = item.get('discountUnit')?.value;

		if (discountUnit === 'amount') {
			return discount;
		} else if (discountUnit === 'percentage') {
			return (discount * itemTotal) / 100;
		}
		return 0;
	}

	private calculateItemTax(item: any): number {
		if (!this.form().get('showTax')?.value) return 0;

		const itemTotal = this.calculateItemBasicTotal(item);
		const tax = Number(item.get('tax')?.value) || 0;
		return (tax * itemTotal) / 100;
	}

	private calculateLumpSumDiscount(totalAmount: number): number {
		const lumSupDiscount = Number(this.form().get('totalDiscount')?.value) || 0;
		const discountUnit = this.form().get('totalDiscountUnit')?.value;

		if (discountUnit === 'amount') {
			return lumSupDiscount;
		} else if (discountUnit === 'percentage') {
			return (lumSupDiscount * totalAmount) / 100;
		}
		return 0;
	}

	private addCategoryRowsToModel(model: CreateOrUpdateQuotationRequestModel) {
		for (const category of this.quotationFormComponent.categoriesList()) {
			const categoryFormGroup = (this.form().get('categories') as FormArray).controls?.find(
				(cat) => cat.get('categoryId')?.value === category.value
			) as FormGroup;
			const rowsFormArray = categoryFormGroup.get('rows') as FormArray;

			for (let i = 0; i < rowsFormArray.length; i++) {
				const rowFormGroup = rowsFormArray.at(i) as FormGroup;
				this.addRowToModel(model, rowFormGroup, category.value, i);
			}
		}
	}

	private addOptionalRowsToModel(model: CreateOrUpdateQuotationRequestModel) {
		const optionalRows = this.getOptionalRowsFormArray();
		for (let i = 0; i < optionalRows.length; i++) {
			const rowFormGroup = optionalRows.at(i) as FormGroup;
			this.addRowToModel(model, rowFormGroup, null, i);
		}
	}

	private addRowToModel(
		model: CreateOrUpdateQuotationRequestModel,
		rowFormGroup: FormGroup,
		categoryId: string | null,
		index: number
	) {
		if (rowFormGroup.get('isSubHeading')?.value) {
			model.rows.push({
				id: crypto.randomUUID(),
				...(categoryId && { categoryId }),
				index,
				itemName: '',
				isSubHeading: true,
				description: rowFormGroup.get('description')?.value,
				isHighlight: false,
			});
		} else {
			const newRowId = crypto.randomUUID();
			model.rows.push(this.buildRowData(rowFormGroup, categoryId, index, newRowId));

			const subRowsFormArray = rowFormGroup.get('subRows') as FormArray;
			for (let j = 0; j < subRowsFormArray.length; j++) {
				const subRowFormGroup = subRowsFormArray.at(j) as FormGroup;
				model.rows.push(this.buildRowData(subRowFormGroup, categoryId, j, undefined, newRowId));
			}
		}
	}

	private buildRowData(
		rowFormGroup: FormGroup,
		categoryId: string | null,
		index: number,
		id?: string,
		parentRowId?: string
	) {
		return {
			id: id || rowFormGroup.get('id')?.value || crypto.randomUUID(),
			...(categoryId && { categoryId }),
			index,
			itemId: rowFormGroup.get('itemId')?.value,
			itemName: rowFormGroup.get('itemName')?.value,
			description: rowFormGroup.get('description')?.value,
			quantity: rowFormGroup.get('quantity')?.value,
			unit: rowFormGroup.get('unit')?.value,
			unitPrice: rowFormGroup.get('rate')?.value,
			discountAmount:
				this.form().get('showDiscount')?.value &&
				rowFormGroup.get('discountUnit')?.value === 'amount'
					? rowFormGroup.get('discount')?.value
					: null,
			discountPercentage:
				this.form().get('showDiscount')?.value &&
				rowFormGroup.get('discountUnit')?.value === 'percentage'
					? rowFormGroup.get('discount')?.value
					: null,
			taxPercentage: this.form().get('showTax')?.value ? rowFormGroup.get('tax')?.value : null,
			amount: this.getItemTotalAmount(rowFormGroup),
			remarks: rowFormGroup.get('remarks')?.value,
			...(parentRowId && { parentRowId }),
			isSubHeading: false,
			isHighlight: false,
			complimentaryGift: rowFormGroup.get('isComplimentaryGift')?.value,
		};
	}

	// ==================== HostListener ====================
	@HostListener('window:beforeunload', ['$event'])
	unloadNotification($event: any) {
		if (this.form().dirty && !this.canDeactivateFlag) {
			$event.preventDefault();
			$event.returnValue = true;
		}
	}

	async canDeactivate(): Promise<boolean> {
		if (this.form().dirty && !this.canDeactivateFlag) {
			const result = await this.popupService.open({
				title: 'Unsaved Changes',
				message: 'You have unsaved changes. Are you sure you want to leave?',
				isConfirm: true,
			}).result;
			return result;
		}
		return true;
	}
}
