import { Component } from '@angular/core';
import { CommunicationService } from '../../core/services/communication.service';
import { DashboardTodoList } from './todo-list/todo-list';
import { DashboardAssignedTodo } from './assigned-todo/assigned-todo';
import { DashboardActiveProjects } from './active-projects/active-projects';
import { DashboardNotifications } from './notifications/notifications';

@Component({
	selector: 'app-dashboard',
	imports: [DashboardTodoList, DashboardAssignedTodo, DashboardActiveProjects, DashboardNotifications],
	templateUrl: './dashboard.html',
	styleUrl: './dashboard.scss',
})
export class Dashboard {
	// ==================== Route & State ====================
	protected title = 'Dashboard';

	constructor(private communicationService: CommunicationService) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.title);
	}
}
