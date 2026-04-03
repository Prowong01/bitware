import {
	ChangeDetectorRef,
	Component,
	ElementRef,
	Inject,
	PLATFORM_ID,
	signal,
	ViewChild,
	WritableSignal,
} from '@angular/core';
import {
	ProjectDetailResponseModel,
	VarianceOrderResponseModel,
} from '../../../core/models/project/project-model';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin, Subscription } from 'rxjs';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { ActivatedRoute, Router } from '@angular/router';
import { ErrorService } from '../../../core/services/error.service';
import { CommunicationService } from '../../../core/services/communication.service';
import { ProjectService } from '../../../core/services/api/project.service';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import { FormInputType } from '../../../core/models/ui/enum';
import { VarianceForm } from '../../../shared/components/forms/variance-form/variance-form';

@Component({
	selector: 'app-variance-order-details',
	imports: [VarianceForm, FormInput, Breadcrumb, ReactiveFormsModule],
	templateUrl: './variance-order-details.html',
	styleUrl: './variance-order-details.scss',
})
export class VarianceOrderDetails {
	// ==================== ViewChild ====================
	@ViewChild('varianceForm') varianceForm: ElementRef;
	@ViewChild('varianceFormComponent') varianceFormComponent: VarianceForm;

	// ==================== Route & State ====================
	protected activeMenuItem = 'Payment';
	projectId: string | null = null;
	varianceId: string | null = null;
	project: WritableSignal<ProjectDetailResponseModel> = signal(null);
	currentVariance: WritableSignal<VarianceOrderResponseModel | null> = signal(null);

	// ==================== Form ====================
	form: WritableSignal<FormGroup> = signal(null);

	// ==================== UI State ====================
	isLoading: boolean = false;
	showFormError: boolean = false;

	// ==================== Breadcrumbs ====================
	breadcrumbItems: BreadcrumbItemModel[] = [];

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
		private errorService: ErrorService,
		private formBuilder: FormBuilder,
		private communicationService: CommunicationService,
		private projectService: ProjectService,
		private cdr: ChangeDetectorRef,
		private router: Router,
		@Inject(PLATFORM_ID) private platformId: Object
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.setupForm();

		this.communicationService.passCurrentMenuItem(this.activeMenuItem);
	}

	ngAfterViewInit() {
		this.routeSubscription = this.route.paramMap.subscribe((params) => {
			this.projectId = params.get('projectId');
			this.varianceId = params.get('varianceOrderId');

			this.fetchData();
		});
	}

	ngOnDestroy() {
		this.routeSubscription?.unsubscribe();
		this.dataSubscription?.unsubscribe();
		this.showDiscountSubscription?.unsubscribe();
		this.showTaxSubscription?.unsubscribe();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		this.dataSubscription?.unsubscribe();

		const apiCalls = [
			this.projectService.getProjectById(this.projectId),
			this.projectService.getVarianceOrderById(this.projectId, this.varianceId),
		];

		this.dataSubscription = forkJoin(apiCalls).subscribe({
			next: (result) => {
				const [projectResponse, varianceOrderResponse] = result as [
					ProjectDetailResponseModel,
					VarianceOrderResponseModel
				];

				this.project.set(projectResponse);
				this.currentVariance.set(varianceOrderResponse);
				this.setupBreadcrumbs();
				this.populateFormWithVarianceData();
			},

			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Private Helper Methods ====================
	private setupForm() {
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

		this.form().get('description').disable();
		this.form().get('showDiscount').disable();
		this.form().get('showTax').disable();
		this.form().get('totalDiscount').disable();
		this.form().get('totalDiscountUnit').disable();
		this.form().get('showOptional').disable();
		this.form().get('remarks').disable();
		this.form().get('categories').disable();
		this.form().get('optionalItems').disable();
	}

	private populateFormWithVarianceData() {
		if (!this.currentVariance()) return;

		this.form().get('description').setValue(this.currentVariance().description);

		this.varianceFormComponent.populateFormDataWithVarianceData(this.currentVariance());
	}

	private setupBreadcrumbs() {
		this.breadcrumbItems = [
			{ label: 'Payments', url: '/payments' },
			{ label: this.project().projectCode, url: `/payments/${this.projectId}/variance-orders` },
			{ label: this.currentVariance().varianceCode, url: '', isActive: true },
		];

		this.cdr.markForCheck();
	}

	// ==================== UI Helpers ====================
	getItemTotalAmountWithoutDiscountAndTax(row: any): number {
		let total = 0;
		const quantity = row.get('quantity')?.value || 0;
		const rate = row.get('rate')?.value || 0;

		total = quantity * rate;

		return parseFloat(total.toFixed(2));
	}

	getTotalAmount(): number {
		let total = 0;

		(this.form().get('categories') as FormArray)?.controls?.forEach((category) => {
			(category.get('rows') as FormArray)?.controls?.forEach((item) => {
				const itemTotal = this.getItemTotalAmountWithoutDiscountAndTax(item);
				total += itemTotal;

				const subRows = item.get('subRows') as FormArray;
				subRows?.controls?.forEach((subItem) => {
					const subItemTotal = this.getItemTotalAmountWithoutDiscountAndTax(subItem);
					total += subItemTotal;
				});
			});
		});

		return parseFloat(total.toFixed(2));
	}

	getTotalDiscountAmount(): number {
		let totalDiscount = 0;
		(this.form().get('categories') as FormArray)?.controls?.forEach((category) => {
			(category.get('rows') as FormArray)?.controls?.forEach((item) => {
				if (item.get('isSubHeading')?.value) {
					return;
				}

				const quantity = Number(item.get('quantity')?.value) || 0;
				const rate = Number(item.get('rate')?.value) || 0;
				let itemTotal = quantity * rate;
				const discount = Number(item.get('discount')?.value) || 0;

				if (this.form().get('showDiscount')?.value) {
					if (item.get('discountUnit')?.value === 'amount') {
						totalDiscount += discount;
					} else if (item.get('discountUnit')?.value === 'percentage') {
						const discountAmount = (discount * itemTotal) / 100;
						totalDiscount += discountAmount;
					}
				}

				const subRows = item.get('subRows') as FormArray;
				subRows?.controls?.forEach((subItem) => {
					const subQuantity = Number(subItem.get('quantity')?.value) || 0;
					const subRate = Number(subItem.get('rate')?.value) || 0;
					let subItemTotal = subQuantity * subRate;
					const subDiscount = Number(subItem.get('discount')?.value) || 0;

					if (this.form().get('showDiscount')?.value) {
						if (subItem.get('discountUnit')?.value === 'amount') {
							totalDiscount += subDiscount;
						} else if (subItem.get('discountUnit')?.value === 'percentage') {
							const discountAmount = (subDiscount * subItemTotal) / 100;
							totalDiscount += discountAmount;
						}
					}
				});
			});
		});

		return parseFloat(totalDiscount.toFixed(2));
	}

	getTotalTaxAmount(): number {
		let totalTax = 0;
		(this.form().get('categories') as FormArray)?.controls?.forEach((category) => {
			(category.get('rows') as FormArray)?.controls?.forEach((item) => {
				if (item.get('isSubHeading')?.value) {
					return;
				}
				const quantity = Number(item.get('quantity')?.value) || 0;
				const rate = Number(item.get('rate')?.value) || 0;
				let itemTotal = quantity * rate;
				const tax = Number(item.get('tax')?.value) || 0;
				if (this.form().get('showTax')?.value) {
					const taxAmount = (tax * itemTotal) / 100;
					totalTax += taxAmount;
				}

				const subRows = item.get('subRows') as FormArray;
				subRows?.controls?.forEach((subItem) => {
					const subQuantity = Number(subItem.get('quantity')?.value) || 0;
					const subRate = Number(subItem.get('rate')?.value) || 0;
					let subItemTotal = subQuantity * subRate;
					const subTax = Number(subItem.get('tax')?.value) || 0;
					if (this.form().get('showTax')?.value) {
						const taxAmount = (subTax * subItemTotal) / 100;
						totalTax += taxAmount;
					}
				});
			});
		});

		return parseFloat(totalTax.toFixed(2));
	}

	getTotalComplimentaryAmount(): number {
		let totalComplimentary = 0;
		(this.form().get('categories') as FormArray)?.controls?.forEach((category) => {
			(category.get('rows') as FormArray)?.controls?.forEach((item) => {
				if (item.get('isSubHeading')?.value || !item.get('isComplimentaryGift')?.value) {
					return;
				}
				const quantity = Number(item.get('quantity')?.value) || 0;
				const rate = Number(item.get('rate')?.value) || 0;
				let itemTotal = quantity * rate;
				totalComplimentary += itemTotal;

				const subRows = item.get('subRows') as FormArray;
				subRows?.controls?.forEach((subItem) => {
					if (!subItem.get('isComplimentaryGift')?.value) {
						return;
					}
					const subQuantity = Number(subItem.get('quantity')?.value) || 0;
					const subRate = Number(subItem.get('rate')?.value) || 0;
					let subItemTotal = subQuantity * subRate;
					totalComplimentary += subItemTotal;
				});
			});
		});

		return parseFloat(totalComplimentary.toFixed(2));
	}

	getFinalAmount(): number {
		let final = 0;
		const totalAmount = this.getTotalAmount();
		const totalTax = this.getTotalTaxAmount();
		const totalDiscount = this.getTotalDiscountAmount();
		const totalComplimentary = this.getTotalComplimentaryAmount();

		final = totalAmount + totalTax - totalDiscount - totalComplimentary;

		const lumSupDiscount = Number(this.form().get('totalDiscount')?.value) || 0;
		if (this.form().get('totalDiscountUnit')?.value === 'amount') {
			final -= lumSupDiscount;
		} else if (this.form().get('totalDiscountUnit')?.value === 'percentage') {
			final -= (lumSupDiscount * totalAmount) / 100;
		}

		return parseFloat(final.toFixed(2));
	}

	getSummaryTotalDiscount(): number {
		let totalDiscount = this.getTotalDiscountAmount();
		const lumSupDiscount = Number(this.form().get('totalDiscount')?.value) || 0;
		const totalAmount = this.getTotalAmount();
		if (this.form().get('totalDiscountUnit')?.value === 'amount') {
			totalDiscount += lumSupDiscount;
		} else if (this.form().get('totalDiscountUnit')?.value === 'percentage') {
			totalDiscount += (lumSupDiscount * totalAmount) / 100;
		}
		return parseFloat(totalDiscount.toFixed(2));
	}

	getOptionalRowsFormArray() {
		return this.form().get('optionalItems') as FormArray;
	}

	getPropertyName(): string | null {
		if (this.projectId && this.project()) {
			return this.project().projectName;
		}

		return null;
	}
}
