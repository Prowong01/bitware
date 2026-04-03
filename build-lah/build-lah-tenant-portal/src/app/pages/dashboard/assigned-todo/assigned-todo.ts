import { Component, signal, WritableSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Tag } from '../../../shared/components/data-display/tag/tag';
import { TagColor } from '../../../core/models/ui/enum';
import { AvatarGroup } from '../../../shared/components/data-display/avatar-group/avatar-group';
import { AvatarModel } from '../../../core/models/ui/avatar';
import { DashboardService } from '../../../core/services/api/dashboard.service';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import {
	AssignedTaskResponseModel,
	AssigneeInfoModel,
} from '../../../core/models/dashboard/dashboard-model';
import { UpdateProjectTaskBoardItemRequestModel } from '../../../core/models/project/project-model';
import { format } from 'date-fns';

@Component({
	selector: 'app-dashboard-assigned-todo',
	imports: [FormsModule, Tag, AvatarGroup],
	templateUrl: './assigned-todo.html',
	styleUrl: './assigned-todo.scss',
})
export class DashboardAssignedTodo {
	tasks: WritableSignal<AssignedTaskResponseModel[]> = signal([]);
	TagColor = TagColor;

	constructor(
		private dashboardService: DashboardService,
		private projectService: ProjectService,
		private errorService: ErrorService
	) {}

	ngOnInit() {
		this.loadTasks();
	}

	loadTasks() {
		this.dashboardService.getAssignedTasks().subscribe({
			next: (tasks) => {
				this.tasks.set(tasks);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	toggleTaskDone(task: AssignedTaskResponseModel) {
		const model: UpdateProjectTaskBoardItemRequestModel = {
			taskBoardId: task.taskBoardId,
			isHeader: false,
			taskName: task.taskName,
			isDone: !task.isDone,
			dueDateTime: task.dueDateTime,
			assigneeUserIds: task.assignees.map((a) => a.userId),
			displayOrder: 0,
		};

		this.projectService.updateProjectTaskBoardItem(task.id, model).subscribe({
			next: () => {
				this.loadTasks();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	formatDueDate(dueDate: Date): string {
		return format(dueDate, 'hh:mm a, dd MMM');
	}

	getAssigneeAvatars(assignees: AssigneeInfoModel[]): AvatarModel[] {
		return assignees.map((assignee) => ({
			userName: assignee.userName,
			imageUrl: assignee.userProfilePictureUrl ?? null,
		}));
	}
}
