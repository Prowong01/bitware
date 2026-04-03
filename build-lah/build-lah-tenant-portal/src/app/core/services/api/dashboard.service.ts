import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import {
	ActiveProjectResponseModel,
	AssignedTaskResponseModel,
	CreatePersonalTaskRequestModel,
	GetNotificationsRequestModel,
	PersonalTaskResponseModel,
	UserNotificationResponseModel,
} from '../../models/dashboard/dashboard-model';
import { convertModelToHttpParams } from '../../utils/params-util';
import { map, Observable } from 'rxjs';
import { StandardResponseModel } from '../../models/base.model';

@Injectable({
	providedIn: 'root',
})
export class DashboardService {
	private route = environment.apiServer + '/dashboard';

	constructor(private http: HttpClient) {}

	// ==================== Personal Tasks ====================

	getPersonalTasks(isDone?: boolean): Observable<PersonalTaskResponseModel[]> {
		const params = convertModelToHttpParams({ isDone });

		return this.http
			.get<StandardResponseModel<PersonalTaskResponseModel[]>>(
				this.route + '/personal-tasks',
				{ params }
			)
			.pipe(map((response) => response.result));
	}

	createPersonalTask(
		model: CreatePersonalTaskRequestModel
	): Observable<PersonalTaskResponseModel> {
		return this.http
			.post<StandardResponseModel<PersonalTaskResponseModel>>(
				this.route + '/personal-tasks',
				model
			)
			.pipe(map((response) => response.result));
	}

	updatePersonalTask(
		taskId: string,
		model: CreatePersonalTaskRequestModel
	): Observable<PersonalTaskResponseModel> {
		return this.http
			.put<StandardResponseModel<PersonalTaskResponseModel>>(
				`${this.route}/personal-tasks/${taskId}`,
				model
			)
			.pipe(map((response) => response.result));
	}

	deletePersonalTask(taskId: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(
				`${this.route}/personal-tasks/${taskId}`
			)
			.pipe(map((response) => response.result));
	}

	// ==================== Assigned Tasks ====================

	getAssignedTasks(): Observable<AssignedTaskResponseModel[]> {
		return this.http
			.get<StandardResponseModel<AssignedTaskResponseModel[]>>(
				this.route + '/assigned-tasks'
			)
			.pipe(map((response) => response.result));
	}

	// ==================== Active Projects ====================

	getActiveProjects(): Observable<ActiveProjectResponseModel[]> {
		return this.http
			.get<StandardResponseModel<ActiveProjectResponseModel[]>>(
				this.route + '/active-projects'
			)
			.pipe(map((response) => response.result));
	}

	// ==================== Notifications ====================

	getNotifications(
		params?: GetNotificationsRequestModel
	): Observable<UserNotificationResponseModel[]> {
		const httpParams = convertModelToHttpParams(params ?? {});

		return this.http
			.get<StandardResponseModel<UserNotificationResponseModel[]>>(
				this.route + '/notifications',
				{ params: httpParams }
			)
			.pipe(map((response) => response.result));
	}

	markNotificationAsRead(notificationId: string): Observable<boolean> {
		return this.http
			.put<StandardResponseModel<boolean>>(
				`${this.route}/notifications/${notificationId}/read`,
				{}
			)
			.pipe(map((response) => response.result));
	}

	markAllNotificationsAsRead(): Observable<boolean> {
		return this.http
			.put<StandardResponseModel<boolean>>(
				this.route + '/notifications/read-all',
				{}
			)
			.pipe(map((response) => response.result));
	}

	getUnreadNotificationCount(): Observable<number> {
		return this.http
			.get<StandardResponseModel<number>>(
				this.route + '/notifications/unread-count'
			)
			.pipe(map((response) => response.result));
	}
}
