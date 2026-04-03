import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { DashboardService } from '../../../core/services/api/dashboard.service';
import { ErrorService } from '../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'app-delete-personal-task',
	imports: [PopupHeader, PopupFooter],
	templateUrl: './delete-personal-task.html',
	styleUrl: './delete-personal-task.scss',
})
export class DeletePersonalTask {
	@Input() taskId: string | null = null;
	isLoading: boolean = false;
	deleteLabel: string = 'Yes, delete';
	cancelLabel: string = 'No, keep it';

	constructor(
		private dashboardService: DashboardService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal
	) {}

	onDelete() {
		if (!this.taskId) return;

		this.isLoading = true;

		this.dashboardService
			.deletePersonalTask(this.taskId)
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
