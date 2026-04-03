import { Component, Input } from '@angular/core';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';

@Component({
	selector: 'app-delete-project-taskboard',
	imports: [PopupHeader, PopupFooter],
	templateUrl: './delete-project-taskboard.html',
	styleUrl: './delete-project-taskboard.scss',
})
export class DeleteProjectTaskboard {
	@Input() taskBoardId: string | null = null;
	isLoading: boolean = false;
	deleteLabel: string = 'Yes, delete';
	cancelLabel: string = 'No, keep it';

	constructor(
		private projectService: ProjectService,
		private errorService: ErrorService,
		private activeModel: NgbActiveModal
	) {}

	onDelete() {
		if (!this.taskBoardId) return;

		this.projectService.deleteProjectTaskBoard(this.taskBoardId).subscribe({
			next: () => {
				this.activeModel.close(true);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}
}
