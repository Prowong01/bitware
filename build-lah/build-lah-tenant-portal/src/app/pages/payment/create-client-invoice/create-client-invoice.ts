import {
	ChangeDetectorRef,
	Component,
	Inject,
	PLATFORM_ID,
	signal,
	WritableSignal,
} from '@angular/core';
import { PaymentService } from '../../../core/services/api/payment.service';
import { ErrorService } from '../../../core/services/error.service';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { ProjectService } from '../../../core/services/api/project.service';
import { ProjectDetailResponseModel } from '../../../core/models/project/project-model';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import {
	ClientInvoiceResponseModel,
	CreateClientInvoiceRequestModel,
	UpdateClientInvoiceRequestModel,
} from '../../../core/models/payment/payment-model';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { ActivatedRoute, Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { InvoiceStatus } from '../../../core/models/payment/enum';
import { CommunicationService } from '../../../core/services/communication.service';
import { PopupService } from '../../../shared/services/popup.service';
import { FormInputType } from '../../../core/models/ui/enum';

@Component({
	selector: 'app-create-client-invoice',
	imports: [ReactiveFormsModule, FormInput, Button, Breadcrumb],
	templateUrl: './create-client-invoice.html',
	styleUrl: './create-client-invoice.scss',
})
export class CreateClientInvoice {
	// ==================== Route & State ====================
	selectedMenuItem: string = 'Payment';
	projectId: WritableSignal<string | null> = signal(null);
	invoiceId: WritableSignal<string | null> = signal(null);
	project: WritableSignal<ProjectDetailResponseModel | null> = signal(null);
	currentInvoice: WritableSignal<ClientInvoiceResponseModel | null> = signal(null);

	// ==================== Form ====================
	form: FormGroup;

	// ==================== UI State ====================
	isSaveAsDraftLoading: boolean = false;
	isSaveLoading: boolean = false;
	isSubmitLoading: boolean = false;
	showFormError: boolean = false;
	isSaveAsDraftAllowed: WritableSignal<boolean> = signal(false);
	isSaveAllowed: WritableSignal<boolean> = signal(false);
	isSubmitAllowed: WritableSignal<boolean> = signal(false);
	selectedProject: WritableSignal<string | null> = signal(null);
	patchDate: Date | null = null;

	// ==================== Dropdowns ====================
	projectDropdownOptions: DropdownMenuOption[] = [];

	// ==================== Breadcrumbs ====================
	breadcrumbItems: BreadcrumbItemModel[] = [];

	// ==================== Subscriptions ====================
	projectIdSubscription: Subscription;
	nextPaymentSubscription: Subscription;
	routeSubscription: Subscription;

	// ==================== Reassigned Variables ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	// ==================== Computed Properties ====================
	get isAnyOperationInProgress(): boolean {
		return this.isSaveAsDraftLoading || this.isSaveLoading || this.isSubmitLoading;
	}

	constructor(
		private paymentService: PaymentService,
		private errorService: ErrorService,
		private projectService: ProjectService,
		private formBuilder: FormBuilder,
		private route: ActivatedRoute,
		private router: Router,
		private communicationService: CommunicationService,
		private cdr: ChangeDetectorRef,
		private popupService: PopupService,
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
		this.projectIdSubscription?.unsubscribe();
		this.nextPaymentSubscription?.unsubscribe();
		this.routeSubscription?.unsubscribe();
	}

	// ==================== Initialization ====================
	initialize() {
		this.setupForm();

		if (!this.projectId()) {
			this.fetchProjects();
		} else if (this.projectId()) {
			this.form.get('projectId').setValue(this.projectId());
			this.form.get('projectId').disable();

			this.fetchProject();

			// Only call getNextInvoiceStage if NOT editing existing invoice
			if (!this.invoiceId()) {
				this.getNextInvoiceStage(this.projectId());
			}
		}

		if (this.projectId() && this.invoiceId()) {
			this.form.get('invoiceId').setValue(this.invoiceId());
			this.form.get('invoiceId').disable();

			this.fetchInvoice();
		}

		this.setupBreadcrumbs();
	}

	// ==================== Data Fetching ====================
	fetchProject() {
		this.projectService.getProjectById(this.projectId()).subscribe({
			next: (result) => {
				this.project.set(result);
				if (this.project().canCreateInvoice && !this.invoiceId()) {
					this.isSaveAsDraftAllowed.set(true);

					this.setupBreadcrumbs();
				}
			},
			error: (error) => {
				this.errorService.showError(error);
				this.redirectBack();
			},
		});
	}

	fetchProjects() {
		this.projectService.getAllProjects({ canCreateInvoice: true }).subscribe({
			next: (response) => {
				this.projectDropdownOptions = response.map((project) => {
					return {
						label: project.projectName,
						value: project.id,
					};
				});

				if (this.projectId()) {
					this.selectedProject.set(
						this.projectDropdownOptions.find((option) => option.value === this.projectId())
							?.label || null
					);
				}

				this.projectIdSubscription = this.form
					.get('projectId')
					.valueChanges.subscribe((projectId) => {
						if (!projectId || projectId === '') return;

						this.getNextInvoiceStage(projectId);
					});
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	fetchInvoice() {
		this.paymentService.getClientInvoiceById(this.projectId(), this.invoiceId()).subscribe({
			next: (response) => {
				this.currentInvoice.set(response);
				this.getNextInvoiceStage(this.projectId());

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
			this.router.navigate(['/payments', this.form.get('projectId')?.value]);
		} else {
			this.router.navigate(['/payments']);
		}
	}

	onSaveAsDraft() {
		if (this.isAnyOperationInProgress) return;

		if (!this.validateForm()) return;

		this.isSaveAsDraftLoading = true;

		const projectId = this.form.get('projectId')?.value;

		const model: CreateClientInvoiceRequestModel = {
			stageNumber: this.form.get('stage')?.value,
			amountInvoiced: this.form.get('amountInvoiced')?.value,
			dueDate: this.form.get('paymentDate')?.value,
			remarks: this.form.get('remarks')?.value,
		};

		this.paymentService
			.createClientInvoice(projectId, model)
			.subscribe({
				next: (response) => {
					const popup = this.popupService.open({
						title: 'Success',
						message: 'Invoice saved successfully.',
					});

					popup.result.then(() => {
						this.router.navigate(['/payments', projectId, 'create-client-invoice', response.id]);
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

		const model: UpdateClientInvoiceRequestModel = {
			amountInvoiced: this.form.get('amountInvoiced')?.value,
			dueDate: this.form.get('paymentDate')?.value,
			remarks: this.form.get('remarks')?.value,
		};

		this.paymentService
			.updateDraftInvoice(
				this.form.get('projectId')?.value,
				this.form.get('invoiceId')?.value,
				model
			)
			.subscribe({
				next: () => {
					this.popupService.open({ title: 'Success', message: 'Invoice saved successfully.' });
					this.fetchInvoice();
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
			.issueInvoice(this.projectId(), this.invoiceId())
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
							'client-invoices',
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

	// ==================== Private Helper Methods ====================
	private setupForm() {
		this.form = this.formBuilder.group({
			projectId: ['', [Validators.required]],
			invoiceId: [''],
			stage: [0, [Validators.required]],
			paymentDate: ['', [Validators.required]],
			amountInvoiced: [0, [Validators.required, Validators.min(1)]],
			remarks: ['', [Validators.required]],
		});

		this.form.get('stage').disable();
	}

	private setupBreadcrumbs() {
		if (this.projectId()) {
			this.breadcrumbItems = [
				{ label: 'Payments', url: '/payments' },
				{ label: this.project().projectCode, url: `/payments/${this.projectId()}/client-invoices` },
				{ label: 'Create Client Invoice', url: null, isActive: true },
			];
		} else {
			this.breadcrumbItems = [
				{ label: 'Payments', url: '/payments' },
				{ label: 'Create Client Invoice', url: null, isActive: true },
			];
		}
	}

	private populateForm() {
		this.patchDate = new Date(this.currentInvoice().dueDate);

		this.form.get('amountInvoiced').setValue(this.currentInvoice().amountInvoiced);
		this.form.get('paymentDate').setValue(this.patchDate);
		this.form.get('remarks').setValue(this.currentInvoice().remarks);
	}

	private getNextInvoiceStage(projectId: string) {
		if (!projectId) return;
		this.nextPaymentSubscription?.unsubscribe();

		this.nextPaymentSubscription = this.paymentService.getNextInvoiceStage(projectId).subscribe({
			next: (response) => {
				this.form.get('stage').setValue(response.stageNumber);

				if (!this.invoiceId()) {
					this.form.get('amountInvoiced').setValue(response.suggestedInvoiceAmount);
				}
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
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

	private redirectBack() {
		if (this.projectId()) {
			this.router.navigate(['/payments', this.projectId(), 'client-invoices']);
		} else {
			this.router.navigate(['/payments']);
		}
	}
}
