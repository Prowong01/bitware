import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { LeadService } from '../../../core/services/api/lead.service';
import { ErrorService } from '../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'app-delete-lead',
	imports: [PopupHeader, PopupFooter],
	templateUrl: './delete-lead.html',
	styleUrl: './delete-lead.scss',
})
export class DeleteLead {
	// ==================== Inputs ====================
	@Input() leadId: string;

	// ==================== UI State ====================
	isLoading: boolean = false;
	deleteLabel: string = 'Yes, delete';
	cancelLabel: string = 'No, keep it';

	// ==================== Lifecycle ====================
	constructor(
		private leadService: LeadService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal
	) {}

	// ==================== Action Handlers ====================
	onDelete() {
		this.isLoading = true;

		this.leadService
			.deleteLeadById(this.leadId)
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
