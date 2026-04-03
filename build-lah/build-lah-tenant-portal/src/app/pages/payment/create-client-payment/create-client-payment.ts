import { Component, signal, ViewChild, WritableSignal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PaymentService } from '../../../core/services/api/payment.service';
import { ErrorService } from '../../../core/services/error.service';
import {
	ClientInvoiceResponseModel,
	CreateClientPaymentRequestModel,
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
import { AdminSettingService } from '../../../core/services/api/admin-setting.service';
import { CompanyBankDetailsListingResponseModel } from '../../../core/models/tenant/tenant-model';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { CommunicationService } from '../../../core/services/communication.service';
import { AllFileFormat } from '../../../core/constants/general.constants';
import { FormInputType } from '../../../core/models/ui/enum';

@Component({
	selector: 'app-create-client-payment',
	imports: [Breadcrumb, ReactiveFormsModule, FormInput, Button],
	templateUrl: './create-client-payment.html',
	styleUrl: './create-client-payment.scss',
})
export class CreateClientPayment {
	// ==================== Route & State ====================
	selectedMenuItem: string = 'Payment';
	projectId: WritableSignal<string | null> = signal(null);
	invoiceId: WritableSignal<string | null> = signal(null);
	project: WritableSignal<ProjectDetailResponseModel | null> = signal(null);
	invoice: WritableSignal<ClientInvoiceResponseModel | null> = signal(null);
	outstandingAmount: WritableSignal<number> = signal(0);

	// ==================== Form ====================
	form: FormGroup;

	// ==================== UI State ====================
	breadcrumbItems: BreadcrumbItemModel[] = [];
	showFormError: boolean = false;
	isLoading: boolean = false;
	isSubmitAllowed: WritableSignal<boolean> = signal(true);

	// ==================== Dropdowns ====================
	projectDropdownOptions: DropdownMenuOption[] = [];
	bankAccountDropdownOptions: DropdownMenuOption[] = [];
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
		private adminSettingService: AdminSettingService,
		private communicationService: CommunicationService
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
		this.fetchBankDetails();

		if (this.projectId()) {
			this.fetchProject();
		} else {
			this.fetchProjects();
		}

		if (this.invoiceId()) {
			this.fetchInvoice();
		}
	}

	fetchBankDetails() {
		this.adminSettingService.getCompanyBankDetailsListing().subscribe({
			next: (result) => {
				this.bankAccountDropdownOptions = (result as CompanyBankDetailsListingResponseModel[]).map(
					(bank) => ({
						label: bank.accountNumber + ' ( ' + bank.accountName + ' )',
						value: bank.id,
					})
				);
			},
		});
	}

	fetchProject() {
		this.projectService.getProjectById(this.projectId()).subscribe({
			next: (result) => {
				this.project.set(result);
				this.form.patchValue({ projectId: this.projectId() });

				if (this.projectId() && !this.invoiceId()) {
					this.getActiveInvoice(this.projectId());
				}

				this.setupBreadcrumbs();
			},
			error: (error) => {
				this.errorService.showError(error);
				this.redirectBack();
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
							this.form.get('isFillAmountReceivedChecked')?.setValue(false);

							if (!projectId || projectId == '') {
								this.invoice.set(null);
								this.outstandingAmount.set(0);
								this.form.get('amountReceived')?.setValidators([Validators.max(0)]);
								this.form.get('amountReceived')?.updateValueAndValidity();
								return;
							}

							this.getActiveInvoice(projectId);
						});
				}
			},
		});
	}

	fetchInvoice() {
		this.paymentService.getClientInvoiceById(this.projectId(), this.invoiceId()).subscribe({
			next: (result) => {
				this.invoice.set(result);
				this.form.get('invoiceId').setValue(this.invoiceId());
				this.form.get('projectId').setValue(this.projectId());
				this.form.get('projectId').disable();
				this.form.get('amountReceived').setValidators([Validators.max(result.outstandingAmount)]);
				this.form.get('amountReceived').updateValueAndValidity();

				this.outstandingAmount.set(result.outstandingAmount);

				this.setupBreadcrumbs();
			},
			error: (error) => {
				this.errorService.showError(error);
				this.redirectBack();
			},
		});
	}

	getActiveInvoice(projectId: string) {
		this.paymentService.getCurrentActiveClientInvoice(projectId).subscribe({
			next: (result) => {
				this.form.get('invoiceId').setValue(result.id);
				this.invoice.set(result);
				this.isSubmitAllowed.set(true);
				this.form.get('amountReceived').setValidators([Validators.max(result.outstandingAmount)]);
				this.form.get('amountReceived').updateValueAndValidity();

				this.outstandingAmount.set(result.outstandingAmount);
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

		const projectId = this.form.get('projectId').value;
		const invoiceId = this.form.get('invoiceId').value;

		const model: CreateClientPaymentRequestModel = {
			contactName: this.form.get('contactName')?.value,
			amountReceived: this.form.get('amountReceived')?.value,
			paymentDate: this.form.get('paymentDate')?.value,
			paymentMethod: this.form.get('paymentMethod')?.value,
			depositTo: this.form.get('depositTo')?.value,
			transactionNumber: this.form.get('transactionNumber')?.value,
			remarks: this.form.get('remarks')?.value,
			taxDeducted: this.form.get('taxDeducted')?.value,
			paymentAttachment: this.form.get('paymentAttachment')?.value,
		};

		this.paymentService
			.createClientPayment(projectId, invoiceId, model)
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
			contactName: ['', [Validators.required]],
			amountReceived: [0, [Validators.required, Validators.min(0.01)]],
			paymentDate: ['', [Validators.required]],
			paymentMethod: ['', [Validators.required]],
			depositTo: ['', [Validators.required]],
			transactionNumber: ['', [Validators.required]],
			remarks: ['', Validators.required],
			taxDeducted: [false, [Validators.required]],
			paymentAttachment: [null, [Validators.required]],
			isFillAmountReceivedChecked: [false],
		});

		if (this.projectId()) {
			this.form.get('projectId')?.disable();
		}

		this.fillSubscription = this.form
			.get('isFillAmountReceivedChecked')
			?.valueChanges.subscribe((isChecked) => {
				if (isChecked) {
					this.form.get('amountReceived')?.setValue(this.outstandingAmount());
				}
			});

		this.amountSubscription = this.form
			.get('amountReceived')
			?.valueChanges.subscribe((amountReceived) => {
				if (amountReceived != this.outstandingAmount()) {
					this.form.get('isFillAmountReceivedChecked')?.setValue(false, { emitEvent: false });
				}
			});
	}

	private setupBreadcrumbs() {
		this.breadcrumbItems = [{ label: 'Payments', url: '/payments' }];

		if (this.projectId() && this.project()) {
			this.breadcrumbItems.push({
				label: this.project().projectCode,
				url: '/payments/' + this.projectId() + '/client-invoices',
			});
		}

		if (this.invoiceId() && this.invoice()) {
			this.breadcrumbItems.push({
				label: 'Invoice #' + this.invoice().invoiceNumber,
				url: '/payments/' + this.projectId() + '/client-invoices/' + this.invoiceId(),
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
				`payments/${this.form.get('projectId')?.value}/client-invoices/${
					this.form.get('invoiceId')?.value
				}`,
			]);
		} else if (this.form.get('projectId')?.value && !this.form.get('invoiceId')?.value) {
			this.router.navigate([`payments/${this.form.get('projectId')?.value}/client-invoices`]);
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
