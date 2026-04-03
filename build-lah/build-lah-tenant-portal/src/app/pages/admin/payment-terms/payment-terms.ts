import { Component, signal, WritableSignal } from '@angular/core';
import { CommunicationService } from '../../../core/services/communication.service';
import { PopupService } from '../../../shared/services/popup.service';
import { PaymentService } from '../../../core/services/api/payment.service';
import { ErrorService } from '../../../core/services/error.service';
import { AddPaymentTerm } from './add-payment-term/add-payment-term';
import {
	PaymentTermListingResponseModel,
	PaymentTermStageRequestModel,
	PaymentTermStageResponseModel,
	UpdatePaymentTermRequestModel,
} from '../../../core/models/payment/payment-model';
import { EditPaymentTerm } from './edit-payment-term/edit-payment-term';
import { DeletePaymentTerm } from './delete-payment-term/delete-payment-term';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { Tag } from '../../../shared/components/data-display/tag/tag';
import { TagColor } from '../../../core/models/ui/enum';

@Component({
	selector: 'app-payment-terms',
	imports: [Button, Tag],
	templateUrl: './payment-terms.html',
	styleUrl: './payment-terms.scss',
})
export class PaymentTerms {
	// ==================== Route & State ====================
	protected title = 'Payment Terms';

	// ==================== Data & State / Data Maps ====================
	paymentTerms: WritableSignal<PaymentTermListingResponseModel[]> = signal([]);

	// ==================== UI State ====================
	isDuplicateLoading: boolean = false;
	isMarkAsDefaultLoading: boolean = false;

	// ==================== Constants ====================
	TagColor = TagColor;

	constructor(
		private communicationService: CommunicationService,
		private popupService: PopupService,
		private paymentService: PaymentService,
		private errorService: ErrorService
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.title);

		this.fetchData();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		this.paymentService.getPaymentTerms().subscribe({
			next: (response) => {
				this.paymentTerms.set(response);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Popup Handlers ====================
	onOpenCreate() {
		const popup = this.popupService.openCustom(AddPaymentTerm);

		popup.result.then((result) => {
			if (result) {
				this.fetchData();
			}
		});
	}

	onOpenEdit(paymentTermId: string) {
		const popup = this.popupService.openCustom(EditPaymentTerm);
		popup.componentInstance.paymentTermId = paymentTermId;

		popup.result.then((result) => {
			if (result == 'delete') {
				this.onOpenDelete(paymentTermId);
			} else if (result) {
				this.fetchData();
			}
		});
	}

	onOpenDelete(paymentTermId: string) {
		const popup = this.popupService.openCustom(DeletePaymentTerm);
		popup.componentInstance.paymentTermId = paymentTermId;

		popup.result.then((result) => {
			if (result) {
				this.fetchData();
			}
		});
	}

	// ==================== UI Helpers ====================
	getStagePercentages(stages: PaymentTermStageResponseModel[] | null): string {
		if (!stages) {
			return '';
		}

		return stages.map((stage) => `${stage.percentage.toFixed(2)}%`).join(' | ');
	}

	// ==================== Action Handlers ====================
	onDuplicate(paymentTermId: string) {
		this.isDuplicateLoading = true;

		this.paymentService
			.duplicatePaymentTerm(paymentTermId)
			.subscribe({
				next: () => {
					this.fetchData();
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isDuplicateLoading = false;
			});
	}

	onMarkAsDefault(paymentTermId: string) {
		this.isMarkAsDefaultLoading = true;

		const selectedTerm = this.paymentTerms().find((term) => term.id === paymentTermId);

		const model: UpdatePaymentTermRequestModel = {
			name: selectedTerm.name,
			isDefault: true,
			stages: selectedTerm.stages.map((stage) => {
				const stageRequestModel: PaymentTermStageRequestModel = {
					stageNumber: stage.stageNumber,
					milestone: stage.milestone,
					percentage: stage.percentage,
				};
				return stageRequestModel;
			}),
		};

		this.paymentService
			.updatePaymentTerm(paymentTermId, model)
			.subscribe({
				next: () => {
					this.fetchData();
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isMarkAsDefaultLoading = false;
			});
	}
}
