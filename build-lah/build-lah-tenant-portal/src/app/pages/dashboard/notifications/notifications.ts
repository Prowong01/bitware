import { Component, signal, WritableSignal } from '@angular/core';
import { DashboardService } from '../../../core/services/api/dashboard.service';
import { ErrorService } from '../../../core/services/error.service';
import { UserNotificationResponseModel } from '../../../core/models/dashboard/dashboard-model';
import { Avatar } from '../../../shared/components/data-display/avatar/avatar';
import { format } from 'date-fns';

@Component({
	selector: 'app-dashboard-notifications',
	imports: [Avatar],
	templateUrl: './notifications.html',
	styleUrl: './notifications.scss',
})
export class DashboardNotifications {
	notifications: WritableSignal<UserNotificationResponseModel[]> = signal([]);
	unreadCount: WritableSignal<number> = signal(0);

	constructor(
		private dashboardService: DashboardService,
		private errorService: ErrorService
	) {}

	ngOnInit() {
		this.loadNotifications();
		this.loadUnreadCount();
	}

	loadNotifications() {
		this.dashboardService.getNotifications({ take: 50 }).subscribe({
			next: (notifications) => {
				this.notifications.set(notifications);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	loadUnreadCount() {
		this.dashboardService.getUnreadNotificationCount().subscribe({
			next: (count) => {
				this.unreadCount.set(count);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	markAsRead(notification: UserNotificationResponseModel) {
		if (notification.isRead) return;

		this.dashboardService.markNotificationAsRead(notification.id).subscribe({
			next: () => {
				this.notifications.set(
					this.notifications().map((n) =>
						n.id === notification.id ? { ...n, isRead: true } : n
					)
				);
				this.unreadCount.set(Math.max(0, this.unreadCount() - 1));
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	markAllAsRead() {
		if (this.unreadCount() === 0) return;

		this.dashboardService.markAllNotificationsAsRead().subscribe({
			next: () => {
				this.notifications.set(
					this.notifications().map((n) => ({ ...n, isRead: true }))
				);
				this.unreadCount.set(0);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	formatDate(date: Date): string {
		return format(date, 'd MMM yyyy, hh:mm a');
	}
}
