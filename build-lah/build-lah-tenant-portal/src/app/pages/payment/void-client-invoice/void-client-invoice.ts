import { Component, Input } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { PaymentService } from '../../../core/services/api/payment.service';
import { ErrorService } from '../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { VoidInvoiceRequestModel } from '../../../core/models/payment/payment-model';
import { FormInputType } from '../../../core/models/ui/enum';

@Component({
	selector: 'app-void-client-invoice',
	imports: [FormInput, PopupHeader, PopupFooter, ReactiveFormsModule],
	templateUrl: './void-client-invoice.html',
	styleUrl: './void-client-invoice.scss',
})
export class VoidClientInvoice {
	// ==================== Inputs ====================
	@Input() projectId: string | null = null;
	@Input() invoiceId: string | null = null;

	// ==================== Form ====================
	form: FormGroup;
	isLoading: boolean = false;
	showError: boolean = false;

	// ==================== UI State ====================
	cancelLabel: string = 'No, keep it';
	deleteLabel: string = 'Yes, void';

	// ==================== Reassigned Variables ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	// ==================== Lifecycle ====================
	constructor(
		private paymentService: PaymentService,
		private formBuilder: FormBuilder,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal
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

		const model: VoidInvoiceRequestModel = {
			reason: this.form.get('reason')?.value,
		};

		this.paymentService
			.voidClientInvoice(this.projectId, this.invoiceId, model)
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
