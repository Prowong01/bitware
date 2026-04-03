// ==================== Personal Tasks ====================

export interface GetPersonalTasksRequestModel {
	isDone?: boolean;
}

export interface CreatePersonalTaskRequestModel {
	taskName: string;
	isDone: boolean;
	dueDateTime?: Date;
	displayOrder: number;
}

export interface PersonalTaskResponseModel {
	id: string;
	taskName: string;
	isDone: boolean;
	dueDateTime?: Date;
	displayOrder: number;
	createdAt: Date;
	modifiedAt?: Date;
}

// ==================== Assigned Tasks ====================

export interface AssignedTaskResponseModel {
	id: string;
	taskBoardId: string;
	projectId: string;
	projectCode: string;
	projectName: string;
	taskBoardName: string;
	taskName: string;
	isDone: boolean;
	dueDateTime?: Date;
	assignees: AssigneeInfoModel[];
	createdAt: Date;
}

export interface AssigneeInfoModel {
	userId: string;
	userName: string;
	userProfilePictureUrl?: string;
}

// ==================== Active Projects ====================

export interface ActiveProjectResponseModel {
	id: string;
	projectCode: string;
	projectName: string;
	clientName: string;
	projectProgress: number;
	currentProgress: string;
	projectImageUrl?: string;
}

// ==================== Notifications ====================

export interface GetNotificationsRequestModel {
	isRead?: boolean;
	skip?: number;
	take?: number;
}

export interface UserNotificationResponseModel {
	id: string;
	title: string;
	message: string;
	notificationType: string;
	referenceId?: string;
	referenceType?: string;
	triggeredByUserId?: string;
	triggeredByUserName?: string;
	triggeredByUserProfilePictureUrl?: string;
	isRead: boolean;
	readAt?: Date;
	createdAt: Date;
}
