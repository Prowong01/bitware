import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../../../shared/components/layout/popup-header/popup-header';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ErrorService } from '../../../../core/services/error.service';
import { PaymentService } from '../../../../core/services/api/payment.service';
import { PopupFooter } from '../../../../shared/components/layout/popup-footer/popup-footer';

@Component({
	selector: 'app-delete-payment-term',
	imports: [PopupHeader, PopupFooter],
	templateUrl: './delete-payment-term.html',
	styleUrl: './delete-payment-term.scss',
})
export class DeletePaymentTerm {
	// ==================== Inputs ====================
	@Input() paymentTermId: string;

	// ==================== UI State ====================
	deleteLabel: string = 'Yes, delete';
	cancelLabel: string = 'No, keep it';
	isLoading: boolean = false;

	constructor(
		private paymentService: PaymentService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal
	) {}

	// ==================== Action Handlers ====================
	onDelete() {
		this.isLoading = true;

		this.paymentService
			.deletePaymentTerm(this.paymentTermId)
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
