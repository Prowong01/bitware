import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'app-delete-project-task',
	imports: [PopupHeader, PopupFooter],
	templateUrl: './delete-project-task.html',
	styleUrl: './delete-project-task.scss',
})
export class DeleteProjectTask {
	@Input() taskItemId: string | null = null;
	isLoading: boolean = false;
	deleteLabel: string = 'Yes, delete';
	cancelLabel: string = 'No, keep it';

	constructor(
		private projectService: ProjectService,
		private errorService: ErrorService,
		private activeModel: NgbActiveModal
	) {}

	onDelete() {
		if (!this.taskItemId) return;

		this.projectService.deleteProjectTaskBoardItem(this.taskItemId).subscribe({
			next: () => {
				this.activeModel.close(true);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}
}
