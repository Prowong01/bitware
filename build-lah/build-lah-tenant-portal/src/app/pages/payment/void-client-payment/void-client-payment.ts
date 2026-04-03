import { Component, Input } from '@angular/core';
import { PaymentService } from '../../../core/services/api/payment.service';
import { ErrorService } from '../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { FormInputType } from '../../../core/models/ui/enum';
import { VoidPaymentRequestModel } from '../../../core/models/payment/payment-model';

@Component({
	selector: 'app-void-client-payment',
	imports: [PopupHeader, PopupFooter, FormInput, ReactiveFormsModule],
	templateUrl: './void-client-payment.html',
	styleUrl: './void-client-payment.scss',
})
export class VoidClientPayment {
	// ==================== Inputs ====================
	@Input() projectId: string | null = null;
	@Input() invoiceId: string | null = null;
	@Input() paymentId: string | null = null;

	// ==================== UI State ====================
	cancelLabel: string = 'No, keep it';
	deleteLabel: string = 'Yes, void';
	form: FormGroup;
	isLoading: boolean = false;
	showError: boolean = false;

	// ==================== Reassigned Variables ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	// ==================== Lifecycle ====================
	constructor(
		private paymentService: PaymentService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal,
		private formBuilder: FormBuilder
	) {}

	ngOnInit() {
		this.form = this.formBuilder.group({
			reason: ['', [Validators.required]],
		});
	}

	// ==================== Action Handlers ====================
	onDelete() {
		this.form.markAllAsTouched();

		if (this.form.invalid) {
			this.showError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.isLoading = true;

		const model: VoidPaymentRequestModel = {
			reason: this.form.get('reason')?.value,
		};

		this.paymentService
			.voidClientPayment(this.projectId, this.invoiceId, this.paymentId, model)
			.subscribe({
				next: () => {
					this.activeModal.close(true);
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isLoading = false;
			});
	}
}
