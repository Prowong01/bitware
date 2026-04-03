import { ChangeDetectorRef, Component, signal, WritableSignal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PaymentService } from '../../../core/services/api/payment.service';
import { ErrorService } from '../../../core/services/error.service';
import {
	CreateVendorPaymentRequestModel,
	VendorInvoiceResponseModel,
} from '../../../core/models/payment/payment-model';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { PaymentMethodDescription } from '../../../core/models/payment/enum';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ProjectService } from '../../../core/services/api/project.service';
import { ProjectDetailResponseModel } from '../../../core/models/project/project-model';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { CommunicationService } from '../../../core/services/communication.service';
import { AllFileFormat } from '../../../core/constants/general.constants';
import { FormInputType } from '../../../core/models/ui/enum';

@Component({
	selector: 'app-create-vendor-payment',
	imports: [Breadcrumb, ReactiveFormsModule, FormInput, Button],
	templateUrl: './create-vendor-payment.html',
	styleUrl: './create-vendor-payment.scss',
})
export class CreateVendorPayment {
	// ==================== Route & State ====================
	selectedMenuItem: string = 'Payment';
	projectId: WritableSignal<string | null> = signal(null);
	invoiceId: WritableSignal<string | null> = signal(null);
	project: WritableSignal<ProjectDetailResponseModel | null> = signal(null);
	invoice: WritableSignal<VendorInvoiceResponseModel | null> = signal(null);

	// ==================== Form ====================
	form: FormGroup;

	// ==================== UI State ====================
	breadcrumbItems: BreadcrumbItemModel[] = [];
	showFormError: boolean = false;
	isLoading: boolean = false;
	isSubmitAllowed: WritableSignal<boolean> = signal(true);
	outstandingAmount: WritableSignal<number> = signal(0);

	// ==================== Dropdowns ====================
	projectDropdownOptions: DropdownMenuOption[] = [];
	acceptedFileTypes: string = AllFileFormat.join(',');
	paymentMethodDropdownOptions: DropdownMenuOption[] = Object.entries(PaymentMethodDescription).map(
		([key, value]) => ({
			label: value,
			value: key,
		})
	);

	// ==================== Subscriptions ====================
	routeSubscription: Subscription;
	projectIdSubscription: Subscription;
	fillSubscription: Subscription;
	amountSubscription: Subscription;

	// ==================== Reassigned Variables ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(
		private paymentService: PaymentService,
		private errorService: ErrorService,
		private formBuilder: FormBuilder,
		private route: ActivatedRoute,
		private projectService: ProjectService,
		private router: Router,
		private communicationService: CommunicationService,
		private cdr: ChangeDetectorRef
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.selectedMenuItem);

		this.routeSubscription = this.route.paramMap.subscribe((params) => {
			this.projectId.set(params.get('projectId'));
			this.invoiceId.set(params.get('invoiceId'));

			this.initialize();
		});
	}

	ngOnDestroy() {
		this.routeSubscription?.unsubscribe();
		this.projectIdSubscription?.unsubscribe();
		this.fillSubscription?.unsubscribe();
		this.amountSubscription?.unsubscribe();
	}

	// ==================== Initialization ====================
	initialize() {
		this.setupForm();
		this.setupBreadcrumbs();
		this.fetchData();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		if (this.projectId()) {
			this.fetchProject();
		} else {
			this.fetchProjects();
		}

		if (this.invoiceId()) {
			this.fetchInvoice();
		}
	}

	fetchProject() {
		this.projectService.getProjectById(this.projectId()).subscribe({
			next: (result) => {
				this.project.set(result);
				this.form.get('projectId').setValue(this.projectId());

				if (this.projectId() && !this.invoiceId()) {
					this.getActiveInvoice(this.projectId());
				}

				this.setupBreadcrumbs();
			},
			error: (error) => {
				this.errorService.showError(error);
				this.projectId.set(null);
				this.invoiceId.set(null);
				this.outstandingAmount.set(0);
				this.fetchProjects();
			},
		});
	}

	fetchProjects() {
		this.projectId.set(null);

		this.projectService.getAllProjects({ canCreatePayment: true }).subscribe({
			next: (result) => {
				this.projectDropdownOptions = result.map((project) => ({
					label: project.projectCode,
					value: project.id,
				}));

				if (!this.projectId()) {
					this.projectIdSubscription = this.form
						.get('projectId')
						.valueChanges.subscribe((projectId) => {
							if (!projectId || projectId == '') {
								this.invoice.set(null);
								this.outstandingAmount.set(0);
								this.form.get('amountPaid')?.setValidators([Validators.max(0)]);
								this.form.get('amountPaid')?.updateValueAndValidity();
								return;
							}
							this.getActiveInvoice(projectId);
						});
				}
			},
		});
	}

	fetchInvoice() {
		this.paymentService.getVendorInvoiceById(this.projectId(), this.invoiceId()).subscribe({
			next: (result) => {
				this.invoice.set(result);
				this.form.get('invoiceId').setValue(this.invoiceId());
				this.outstandingAmount.set(result.outstandingAmount);
				this.form.get('amountPaid').setValidators([Validators.max(result.outstandingAmount)]);
				this.form.get('amountPaid').updateValueAndValidity();

				this.setupBreadcrumbs();
			},
			error: (error) => {
				this.errorService.showError(error);
				this.invoiceId.set(null);
				this.fetchProjects();
			},
		});
	}

	getActiveInvoice(projectId: string) {
		this.paymentService.getCurrentActiveVendorInvoice(projectId).subscribe({
			next: (invoice) => {
				this.invoice.set(invoice);
				this.form.get('invoiceId').setValue(invoice.id);
				this.isSubmitAllowed.set(true);
				this.outstandingAmount.set(invoice.outstandingAmount);
				this.form.get('amountPaid').setValidators([Validators.max(invoice.outstandingAmount)]);
				this.form.get('amountPaid').updateValueAndValidity();
			},
			error: (error) => {
				this.errorService.showError(error);
				this.isSubmitAllowed.set(false);
			},
		});
	}

	// ==================== Action Handlers ====================
	onCancel() {
		this.redirectBack();
	}

	onCreate() {
		if (!this.validateForm()) return;

		this.isLoading = true;

		const model: CreateVendorPaymentRequestModel = {
			paymentDate: this.form.get('paymentDate')?.value,
			amountPaid: this.form.get('amountPaid')?.value,
			paymentMethod: this.form.get('paymentMethod')?.value,
			transactionNumber: this.form.get('transactionNumber')?.value,
			remarks: this.form.get('remarks')?.value,
			paymentAttachment: this.form.get('paymentAttachment')?.value,
		};

		this.paymentService
			.createVendorPayment(
				this.form.get('projectId')?.value,
				this.form.get('invoiceId')?.value,
				model
			)
			.subscribe({
				next: () => {
					this.redirectBack();
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isLoading = false;
			});
	}

	// ==================== Private Helper Methods ====================
	private setupForm() {
		this.form = this.formBuilder.group({
			projectId: [this.projectId(), [Validators.required]],
			invoiceId: [this.invoiceId(), [Validators.required]],
			paymentDate: [new Date(), [Validators.required]],
			amountPaid: [0, [Validators.required]],
			paymentMethod: ['', [Validators.required]],
			transactionNumber: ['', [Validators.required]],
			remarks: ['', [Validators.required]],
			paymentAttachment: ['', [Validators.required]],
			isFillAmountReceivedChecked: [false],
		});

		if (this.projectId()) {
			this.form.get('projectId').disable();
		}

		this.fillSubscription = this.form
			.get('isFillAmountReceivedChecked')
			?.valueChanges.subscribe((isChecked) => {
				if (isChecked) {
					this.form.get('amountPaid')?.setValue(this.outstandingAmount());
				}
			});

		this.amountSubscription = this.form.get('amountPaid')?.valueChanges.subscribe((amountPaid) => {
			if (amountPaid != this.outstandingAmount()) {
				this.form.get('isFillAmountReceivedChecked')?.setValue(false, { emitEvent: false });
			}
		});
	}

	private setupBreadcrumbs() {
		this.breadcrumbItems = [{ label: 'Payments', url: '/payments' }];

		if (this.projectId() && this.project()) {
			this.breadcrumbItems.push({
				label: this.project().projectCode,
				url: '/payments/' + this.projectId() + '/vendor-invoices',
			});
		}

		if (this.invoiceId() && this.invoice()) {
			this.breadcrumbItems.push({
				label: 'Invoice #' + this.invoice().vendorInvoiceNumber,
				url: '/payments/' + this.projectId() + '/vendor-invoices/' + this.invoiceId(),
			});
		}

		this.breadcrumbItems.push({
			label: 'Record Payment',
			url: '',
			isActive: true,
		});
	}

	private redirectBack() {
		if (this.form.get('projectId')?.value && this.form.get('invoiceId')?.value) {
			this.router.navigate([
				`payments/${this.form.get('projectId')?.value}/vendor-invoices/${
					this.form.get('invoiceId')?.value
				}`,
			]);
		} else if (this.form.get('projectId')?.value && !this.form.get('invoiceId')?.value) {
			this.router.navigate([`payments/${this.form.get('projectId')?.value}/vendor-invoices`]);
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
}
