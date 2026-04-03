import { Component, signal, WritableSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { Tag } from '../../../shared/components/data-display/tag/tag';
import { TagColor } from '../../../core/models/ui/enum';
import { DashboardService } from '../../../core/services/api/dashboard.service';
import { ErrorService } from '../../../core/services/error.service';
import { PopupService } from '../../../shared/services/popup.service';
import {
	CreatePersonalTaskRequestModel,
	PersonalTaskResponseModel,
} from '../../../core/models/dashboard/dashboard-model';
import { AddPersonalTask } from '../add-personal-task/add-personal-task';
import { EditPersonalTask } from '../edit-personal-task/edit-personal-task';
import { DeletePersonalTask } from '../delete-personal-task/delete-personal-task';
import { format } from 'date-fns';

@Component({
	selector: 'app-dashboard-todo-list',
	imports: [Button, FormsModule, Tag, NgbDropdownModule],
	templateUrl: './todo-list.html',
	styleUrl: './todo-list.scss',
})
export class DashboardTodoList {
	tasks: WritableSignal<PersonalTaskResponseModel[]> = signal([]);
	TagColor = TagColor;

	constructor(
		private dashboardService: DashboardService,
		private errorService: ErrorService,
		private popupService: PopupService
	) {}

	ngOnInit() {
		this.loadTasks();
	}

	loadTasks() {
		this.dashboardService.getPersonalTasks().subscribe({
			next: (tasks) => {
				this.tasks.set(tasks);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	onAddTask() {
		const popup = this.popupService.openCustom(AddPersonalTask);
		popup.componentInstance.taskCount = this.tasks().length;
		popup.result.then((result) => {
			if (result) {
				this.loadTasks();
			}
		});
	}

	toggleTaskDone(task: PersonalTaskResponseModel) {
		const model: CreatePersonalTaskRequestModel = {
			taskName: task.taskName,
			isDone: !task.isDone,
			dueDateTime: task.dueDateTime,
			displayOrder: task.displayOrder,
		};

		this.dashboardService.updatePersonalTask(task.id, model).subscribe({
			next: () => {
				this.loadTasks();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	onEditTask(task: PersonalTaskResponseModel) {
		const popup = this.popupService.openCustom(EditPersonalTask);
		popup.componentInstance.data = task;
		popup.result.then((result) => {
			if (result === 'delete') {
				this.onDeleteTask(task.id);
			} else if (result) {
				this.loadTasks();
			}
		});
	}

	onDeleteTask(taskId: string) {
		const popup = this.popupService.openCustom(DeletePersonalTask);
		popup.componentInstance.taskId = taskId;
		popup.result.then((result) => {
			if (result) {
				this.loadTasks();
			}
		});
	}

	formatDueDate(dueDate: Date): string {
		return format(dueDate, 'hh:mm a, dd MMM');
	}
}
