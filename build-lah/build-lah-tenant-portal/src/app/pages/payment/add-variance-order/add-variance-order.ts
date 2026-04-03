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
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { filter, forkJoin, Subscription, switchMap, take } from 'rxjs';
import {
	CreateVarianceOrderRequestModel,
	ProjectDetailResponseModel,
	VarianceOrderResponseModel,
} from '../../../core/models/project/project-model';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { ActivatedRoute, Router } from '@angular/router';
import { ErrorService, scrollToFirstError } from '../../../core/services/error.service';
import { CommunicationService } from '../../../core/services/communication.service';
import { ProjectService } from '../../../core/services/api/project.service';
import { PopupService } from '../../../shared/services/popup.service';
import { isPlatformBrowser } from '@angular/common';
import { ConfirmHideDiscount } from '../../../shared/components/forms/confirm-hide-discount/confirm-hide-discount';
import { ConfirmHideTax } from '../../../shared/components/forms/confirm-hide-tax/confirm-hide-tax';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { FormInputType } from '../../../core/models/ui/enum';
import { VarianceForm } from '../../../shared/components/forms/variance-form/variance-form';

@Component({
	selector: 'app-add-variance-order',
	imports: [Breadcrumb, VarianceForm, ReactiveFormsModule, Button, FormInput],
	templateUrl: './add-variance-order.html',
	styleUrl: './add-variance-order.scss',
})
export class AddVarianceOrder {
	// ==================== ViewChild ====================
	@ViewChild('varianceForm') varianceForm: ElementRef;
	@ViewChild('varianceFormComponent') varianceFormComponent: VarianceForm;

	// ==================== Route & State ====================
	projectId: string | null = null;
	project: WritableSignal<ProjectDetailResponseModel> = signal(null);
	varianceOrderId: string | null = null;
	isViewOnly: boolean = false;

	// ==================== Form ====================
	form: WritableSignal<FormGroup> = signal(null);

	// ==================== UI State ====================
	breadcrumbItems: BreadcrumbItemModel[] = [];
	isSaveAsDraftLoading: boolean = false;
	isSaveLoading: boolean = false;
	isSubmitLoading: boolean = false;
	showFormError: boolean = false;
	canDeactivateFlag: boolean = false;
	isSaveAsDraftAllowed: WritableSignal<boolean> = signal(false);
	isSaveAllowed: WritableSignal<boolean> = signal(false);
	isSubmitAllowed: WritableSignal<boolean> = signal(false);

	// ==================== Subscriptions ====================
	routeSubscription: Subscription;
	dataSubscription: Subscription;
	showDiscountSubscription: Subscription;
	showTaxSubscription: Subscription;

	// ==================== Configuration ====================
	protected activeMenuItem = 'Payment';

	// ==================== Template References ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	// ==================== Constructor ====================
	constructor(
		private route: ActivatedRoute,
		private errorService: ErrorService,
		private formBuilder: FormBuilder,
		private communicationService: CommunicationService,
		private projectService: ProjectService,
		private router: Router,
		private popupService: PopupService,
		private cdr: ChangeDetectorRef,
		@Inject(PLATFORM_ID) private platformId: Object
	) {}

	// ==================== Lifecycle Hooks ====================
	ngOnInit() {
		this.setupForm();
		this.communicationService.passCurrentMenuItem(this.activeMenuItem);
	}

	ngAfterViewInit() {
		if (isPlatformBrowser(this.platformId)) {
			this.routeSubscription = this.route.paramMap.subscribe((params) => {
				this.projectId = params.get('projectId');
				this.varianceOrderId = params.get('varianceOrderId');

				if (this.varianceOrderId) {
					this.isSaveAllowed.set(true);
					this.isSubmitAllowed.set(true);
				} else {
					this.isSaveAsDraftAllowed.set(true);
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

	// ==================== Data Fetching Methods ====================
	fetchData() {
		this.dataSubscription?.unsubscribe();

		const apiCalls: any = [this.projectService.getProjectById(this.projectId!)];

		if (this.varianceOrderId) {
			apiCalls.push(
				this.projectService.getVarianceOrderById(this.projectId!, this.varianceOrderId)
			);
		}
		this.dataSubscription = forkJoin(apiCalls).subscribe({
			next: (result) => {
				if (this.varianceOrderId) {
					const [projectResponse, varianceOrderResponse] = result as [
						ProjectDetailResponseModel,
						VarianceOrderResponseModel
					];

					this.project.set(projectResponse);
					this.varianceFormComponent.categoriesLoaded$
						.pipe(
							filter((loaded) => loaded),
							take(1)
						)
						.subscribe(() => {
							this.varianceFormComponent.populateFormDataWithVarianceData(varianceOrderResponse);
						});
				} else {
					const [projectResponse] = result as [ProjectDetailResponseModel];
					this.project.set(projectResponse);
				}
				this.setupBreadcrumbs();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Form Setup & Management ====================
	setupForm() {
		this.form.set(
			this.formBuilder.group({
				description: ['', [Validators.required]],
				showDiscount: [true],
				showTax: [true],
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

	// ==================== Action Handlers ====================
	onSaveAsDraft() {
		if (!this.validateForm()) return;

		this.isSaveAsDraftLoading = true;
		const model = this.generateModelForSubmission();

		this.projectService
			.createVarianceOrder(this.projectId, model)
			.subscribe({
				next: (response) => {
					const popup = this.popupService.open({
						title: 'Success',
						message: 'Variance Order created successfully.',
					});
					popup.result.then(() => {
						this.canDeactivateFlag = true;
						this.form().markAsUntouched();
						this.router.navigate(['/payments', this.projectId, 'add-variance-order', response.id]);
					});
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isSaveAsDraftLoading = false;
			});
	}

	onSave() {
		if (!this.validateForm()) return;

		this.isSaveLoading = true;

		const model = this.generateModelForSubmission();

		this.projectService
			.updateVarianceOrder(this.projectId, this.varianceOrderId, model)
			.subscribe({
				next: (response) => {
					const popup = this.popupService.open({
						title: 'Success',
						message: 'Variance Order updated successfully.',
					});
					popup.result.then(() => {
						this.canDeactivateFlag = true;
						this.form().markAsUntouched();
						window.location.reload();
					});
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isSaveLoading = false;
			});
	}

	onSubmit() {
		if (!this.validateForm()) return;

		this.isSubmitLoading = true;

		this.projectService
			.submitVarianceOrder(this.projectId, this.varianceOrderId)
			.subscribe({
				next: (response) => {
					const popup = this.popupService.open({
						title: 'Success',
						message: 'Variance Order submitted for approval.',
					});
					popup.result.then(() => {
						this.canDeactivateFlag = true;
						this.form().markAsUntouched();
						this.router.navigate(['/payments', this.projectId, 'variance-orders', response.id]);
					});
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isSubmitLoading = false;
			});
	}

	// ==================== Public Methods ====================
	getPropertyName(): string | null {
		if (this.projectId && this.project()) {
			return this.project().projectName;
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

	generateModelForSubmission(): CreateVarianceOrderRequestModel {
		const model: CreateVarianceOrderRequestModel = {
			projectId: this.projectId,
			description: this.form().get('description').value,
			remarks: this.form().get('remarks')?.value,
			discountAmount:
				this.form().get('totalDiscountUnit')?.value === 'amount'
					? this.form().get('totalDiscount')?.value
					: null,
			discountPercentage:
				this.form().get('totalDiscountUnit')?.value === 'percentage'
					? this.form().get('totalDiscount')?.value
					: null,
			showTaxColumn: this.form().get('showTax')?.value,
			showDiscountColumn: this.form().get('showDiscount')?.value,
			rows: [],
		};

		this.addCategoryRowsToModel(model);
		this.addOptionalRowsToModel(model);

		return model;
	}

	// ==================== Private Helper Methods ====================
	private setupBreadcrumbs() {
		this.breadcrumbItems = [
			{ label: 'Payments', url: '/payments' },
			{ label: this.project().projectCode, url: `/payments/${this.projectId}/variance-orders` },
			{ label: 'Add Variance Order', url: '', isActive: true },
		];
	}

	private validateForm(): boolean {
		this.form().markAllAsTouched();
		if (this.form().invalid) {
			this.showFormError = true;
			this.form().markAllAsDirty();
			scrollToFirstError(this.varianceForm.nativeElement);
			return false;
		}
		return true;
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

	private calculateItemBasicTotal(item: any): number {
		const quantity = Number(item.get('quantity')?.value) || 0;
		const rate = Number(item.get('rate')?.value) || 0;
		if (item.get('isOmission')?.value) {
			return -1 * quantity * rate;
		}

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

	private addCategoryRowsToModel(model: CreateVarianceOrderRequestModel) {
		for (const category of this.varianceFormComponent.categoriesList()) {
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

	private addOptionalRowsToModel(model: CreateVarianceOrderRequestModel) {
		const optionalRows = this.getOptionalRowsFormArray();
		for (let i = 0; i < optionalRows.length; i++) {
			const rowFormGroup = optionalRows.at(i) as FormGroup;
			this.addRowToModel(model, rowFormGroup, null, i);
		}
	}

	private addRowToModel(
		model: CreateVarianceOrderRequestModel,
		rowFormGroup: FormGroup,
		categoryId: string | null,
		index: number
	) {
		if (rowFormGroup.get('isSubHeading')?.value) {
			model.rows.push({
				...(categoryId && { categoryId }),
				index,
				itemName: '',
				isSubHeading: true,
				description: rowFormGroup.get('description')?.value,
				isHighlight: false,
				isOmission: false,
			});
		} else {
			const newRowId = crypto.randomUUID();
			model.rows.push(this.buildRowData(rowFormGroup, categoryId, index));

			const subRowsFormArray = rowFormGroup.get('subRows') as FormArray;
			for (let j = 0; j < subRowsFormArray.length; j++) {
				const subRowFormGroup = subRowsFormArray.at(j) as FormGroup;
				model.rows.push(this.buildRowData(subRowFormGroup, categoryId, j, newRowId));
			}
		}
	}

	private buildRowData(
		rowFormGroup: FormGroup,
		categoryId: string | null,
		index: number,
		parentRowId?: string
	) {
		return {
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
			isOmission: true,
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
