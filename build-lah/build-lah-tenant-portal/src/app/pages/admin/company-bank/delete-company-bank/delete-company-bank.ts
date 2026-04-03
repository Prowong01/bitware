import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../../shared/components/layout/popup-footer/popup-footer';
import { AdminSettingService } from '../../../../core/services/api/admin-setting.service';
import { ErrorService } from '../../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'app-delete-company-bank',
	imports: [PopupHeader, PopupFooter],
	templateUrl: './delete-company-bank.html',
	styleUrl: './delete-company-bank.scss',
})
export class DeleteCompanyBank {
	// ==================== Inputs ====================
	@Input() bankDetailsId: string;

	// ==================== UI State ====================
	deleteLabel: string = 'Yes, delete';
	cancelLabel: string = 'No, keep it';
	isLoading: boolean = false;

	constructor(
		private adminSettingService: AdminSettingService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal
	) {}

	// ==================== Action Handlers ====================
	onDelete() {
		this.isLoading = true;

		this.adminSettingService
			.deleteCompanyBankDetails(this.bankDetailsId)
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
