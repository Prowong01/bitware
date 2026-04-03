import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { FormControl, FormsModule } from '@angular/forms';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import {
	CdkDrag,
	CdkDragDrop,
	CdkDragHandle,
	CdkDropList,
	moveItemInArray,
	transferArrayItem,
} from '@angular/cdk/drag-drop';
import {
	CreateProjectTaskBoardItemRequestModel,
	ProjectTaskBoardItemAssigneeResponseModel,
	ProjectTaskBoardItemResponseModel,
	ProjectTaskBoardResponseModel,
	RearrangeProjectTaskBoardItemsRequestModel,
	RearrangeTaskBoardItemModel,
	UpdateProjectTaskBoardItemRequestModel,
} from '../../../core/models/project/project-model';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { AddProjectTask } from '../add-project-task/add-project-task';
import { PopupService } from '../../../shared/services/popup.service';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { EditProjectTaskboard } from '../edit-project-taskboard/edit-project-taskboard';
import { EditProjectTask } from '../edit-project-task/edit-project-task';
import { OffcanvasService } from '../../../shared/services/offcanvas.service';
import { DeleteProjectTaskboard } from '../delete-project-taskboard/delete-project-taskboard';
import { DeleteProjectTask } from '../delete-project-task/delete-project-task';
import { EditProjectTaskHeader } from '../edit-project-task-header/edit-project-task-header';
import { Tag } from '../../../shared/components/data-display/tag/tag';
import { TagColor } from '../../../core/models/ui/enum';
import { format } from 'date-fns';
import { AvatarGroup } from '../../../shared/components/data-display/avatar-group/avatar-group';
import { AvatarModel } from '../../../core/models/ui/avatar';

@Component({
	selector: 'app-task-board',
	imports: [
		Button,
		FormsModule,
		FormInput,
		CdkDropList,
		CdkDrag,
		CdkDragHandle,
		NgbDropdownModule,
		Tag,
		AvatarGroup,
	],
	templateUrl: './task-board.html',
	styleUrl: './task-board.scss',
})
export class TaskBoard {
	@Input() data: ProjectTaskBoardResponseModel;
	@Input() isActionsAllowed: boolean = true;
	@Output() refreshEmitter: EventEmitter<void> = new EventEmitter<void>();
	addHeaderLabel: FormControl<string> = new FormControl('');

	TagColor = TagColor;

	constructor(
		private popupService: PopupService,
		private projectService: ProjectService,
		private errorService: ErrorService
	) {}

	drop(event: CdkDragDrop<any[]>) {
		if (event.previousContainer === event.container) {
			moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
		} else {
			transferArrayItem(
				event.previousContainer.data,
				event.container.data,
				event.previousIndex,
				event.currentIndex
			);
		}

		if (this.isActionsAllowed) {
			const model: RearrangeProjectTaskBoardItemsRequestModel = {
				taskBoardId: this.data.id,
				items: this.data.taskBoardItems.map((item, index) => {
					const rearrangedItem: RearrangeTaskBoardItemModel = {
						taskBoardItemId: item.id,
						displayOrder: index + 1,
					};
					return rearrangedItem;
				}),
			};

			this.projectService.rearrangeProjectTaskBoardItems(this.data.id, model).subscribe({
				next: () => {
					this.refreshEmitter.emit();
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			});
		}
	}

	onAddHeader(taskBoardId: string) {
		const model: CreateProjectTaskBoardItemRequestModel = {
			taskBoardId: taskBoardId,
			isHeader: true,
			headerText: this.addHeaderLabel.value,
			isDone: false,
			displayOrder: this.data.taskBoardItems.length + 1,
		};

		this.projectService.addProjectTaskBoardItem(model).subscribe({
			next: () => {
				this.refreshEmitter.emit();
				this.addHeaderLabel.setValue('');
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	onAddTaskItem(taskBoardId: string) {
		const popup = this.popupService.openCustom(AddProjectTask);
		popup.componentInstance.taskBoardId = taskBoardId;
		popup.componentInstance.nextDisplayOrder = this.data.taskBoardItems.length + 1;
		popup.result.then((result) => {
			if (result) {
				this.refreshEmitter.emit();
			}
		});
	}

	onEditTaskItem(item: ProjectTaskBoardItemResponseModel) {
		if (!this.isActionsAllowed) return;

		const popup = this.popupService.openCustom(EditProjectTask);
		popup.componentInstance.taskBoardId = item.taskBoardId;
		popup.componentInstance.data = item;
		popup.result.then((result) => {
			if (result == 'delete') {
				this.onDeleteTaskItem(item.id);
			} else if (result) {
				this.refreshEmitter.emit();
			}
		});
	}

	onEditTaskHeader(item: ProjectTaskBoardItemResponseModel) {
		if (!this.isActionsAllowed) return;

		const popup = this.popupService.openCustom(EditProjectTaskHeader);
		popup.componentInstance.taskBoardId = this.data.id;
		popup.componentInstance.data = item;
		popup.result.then((result) => {
			if (result == 'delete') {
				this.onDeleteTaskItem(item.id);
			} else if (result) {
				this.refreshEmitter.emit();
			}
		});
	}

	onEditTaskBoard() {
		const popup = this.popupService.openCustom(EditProjectTaskboard);
		popup.componentInstance.data = this.data;
		popup.result.then((result) => {
			if (result == 'delete') {
				this.onDeleteTaskBoard(this.data.id);
			} else if (result) {
				this.refreshEmitter.emit();
			}
		});
	}

	onDeleteTaskBoard(taskBoardId: string) {
		const popup = this.popupService.openCustom(DeleteProjectTaskboard);
		popup.componentInstance.taskBoardId = taskBoardId;
		popup.result.then((result) => {
			if (result) {
				this.refreshEmitter.emit();
			}
		});
	}

	onDeleteTaskItem(taskItemId: string) {
		const popup = this.popupService.openCustom(DeleteProjectTask);
		popup.componentInstance.taskItemId = taskItemId;
		popup.result.then((result) => {
			if (result) {
				this.refreshEmitter.emit();
			}
		});
	}

	toggleTaskItemDone(item: ProjectTaskBoardItemResponseModel) {
		const model: UpdateProjectTaskBoardItemRequestModel = {
			taskBoardId: item.taskBoardId,
			isHeader: item.isHeader,
			taskName: item.taskName,
			isDone: !item.isDone,
			dueDateTime: item.dueDateTime,
			assigneeUserIds: item.assignees.map((assignee) => assignee.userId),
			displayOrder: item.displayOrder,
		};

		this.projectService.updateProjectTaskBoardItem(item.id, model).subscribe({
			next: () => {
				this.refreshEmitter.emit();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	formatDueDate(dueDate: Date): string {
		return format(dueDate, 'hh:mm a, dd MMM');
	}

	getAssigneeAvatars(item: ProjectTaskBoardItemAssigneeResponseModel[]): AvatarModel[] {
		return item.map((assignee) => ({
			userName: assignee.userName,
			imageUrl: assignee.userProfilePictureUrl,
		}));
	}
}
