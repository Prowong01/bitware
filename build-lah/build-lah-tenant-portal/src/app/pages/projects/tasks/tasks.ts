import { Component, Input, signal, ViewChild, WritableSignal } from '@angular/core';
import { TaskBoard } from '../task-board/task-board';
import { Comments } from '../../../shared/components/comments/comments/comments';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import {
	AddProjectCommentRequestModel,
	ProjectActivityLogRequestModel,
	ProjectActivityLogResponseModel,
	ProjectCommentListingRequestModel,
	ProjectDetailResponseModel,
	ProjectTaskBoardResponseModel,
} from '../../../core/models/project/project-model';
import { CommentModel } from '../../../core/models/ui/comment';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { TenantService } from '../../../core/services/api/tenant.service';
import { PopupService } from '../../../shared/services/popup.service';
import { AddProjectTask } from '../add-project-task/add-project-task';
import { VerticalTimeline } from '../../../shared/components/data-display/vertical-timeline/vertical-timeline';
import { CustomDatePipe } from '../../../core/pipes/custom-date-pipe';
import { Avatar } from '../../../shared/components/data-display/avatar/avatar';

@Component({
	selector: 'app-tasks',
	imports: [TaskBoard, Comments, VerticalTimeline, CustomDatePipe, Avatar],
	templateUrl: './tasks.html',
	styleUrl: './tasks.scss',
})
export class Tasks {
	@Input() projectId: string | null = null;
	@Input() project: ProjectDetailResponseModel | null = null;
	commentForm: FormGroup;
	taskBoards: WritableSignal<ProjectTaskBoardResponseModel[]> = signal([]);
	activityLogs: WritableSignal<ProjectActivityLogResponseModel[]> = signal([]);
	comments: WritableSignal<CommentModel[]> = signal([]);
	userDropdownOptions: DropdownMenuOption[] = [];
	isAddingCommentLoading: WritableSignal<boolean> = signal(false);
	currentPage: WritableSignal<number> = signal(1);
	totalItems: WritableSignal<number> = signal(0);
	itemsPerPage: WritableSignal<number> = signal(10);
	sortBy: WritableSignal<string> = signal('CreatedAt');
	isOrderDesc: WritableSignal<boolean> = signal(true);

	getFormControlFromFormGroup = getFormControlFromFormGroup;

	constructor(
		private formBuilder: FormBuilder,
		private projectService: ProjectService,
		private errorService: ErrorService,
		private tenantService: TenantService
	) {}

	ngOnInit() {
		this.setupForms();
		this.fetchData();
	}

	ngAfterViewInit() {
		const logSentinel = document.getElementById('activity-log-sentinel');

		const observer = new IntersectionObserver(
			(entries) => {
				if (
					entries[0].isIntersecting &&
					this.activityLogs().length < this.totalItems() &&
					this.activityLogs().length > 0
				) {
					this.loadMoreActivityLogs();
				}
			},
			{
				root: null,
				rootMargin: '0px',
				threshold: 0.1,
			}
		);

		if (logSentinel) {
			observer.observe(logSentinel);
		}
	}

	fetchData() {
		if (!this.projectId) return;

		this.fetchTenantUsers();
		this.fetchComments();
		this.fetchActivityLogs();
		this.fetchTaskBoards();
	}

	fetchComments() {
		const commentModel: ProjectCommentListingRequestModel = {
			projectId: this.projectId,
		};

		this.projectService.getProjectComments(commentModel).subscribe({
			next: (result) => {
				this.comments.set(
					result.map((item) => ({
						id: item.id,
						authorName: item.commentedByName,
						authorProfileImageUrl: null,
						content: item.comment,
						createdAt: item.createdAt,
						mentionedUsers: item.mentionedUsers.map((user) => ({
							mentionedUserName: user.userName,
							mentionedUserProfileImageUrl: user.userProfilePictureUrl,
						})),
					}))
				);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	fetchActivityLogs() {
		if (!this.projectId) return;

		const model: ProjectActivityLogRequestModel = {
			projectId: this.projectId,
			keywords: '',
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			currentPage: this.currentPage(),
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
		};

		this.projectService.getProjectActivityLogs(model).subscribe({
			next: (result) => {
				this.activityLogs.set(result.data);
				this.totalItems.set(result.totalCount);
				this.currentPage.set(result.pageIndex);
				this.itemsPerPage.set(result.take);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	loadMoreActivityLogs() {
		if (!this.projectId) return;

		this.currentPage.set(this.currentPage() + 1);

		const model: ProjectActivityLogRequestModel = {
			projectId: this.projectId,
			keywords: '',
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			currentPage: this.currentPage(),
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
		};

		this.projectService.getProjectActivityLogs(model).subscribe({
			next: (result) => {
				this.activityLogs.set([...this.activityLogs(), ...result.data]);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	fetchTaskBoards() {
		this.projectService.getAllProjectTaskBoards(this.projectId).subscribe({
			next: (result) => {
				this.taskBoards.set(result);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	fetchTenantUsers() {
		this.tenantService.getTenantDropdown().subscribe({
			next: (data) => {
				this.userDropdownOptions = data.map((user) => ({
					label: user.fullName,
					value: user.id,
				}));
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	onAddComment() {
		if (!this.projectId) return;
		if (this.commentForm.invalid) return;

		this.isAddingCommentLoading.set(true);
		const model: AddProjectCommentRequestModel = {
			projectId: this.projectId,
			comment: this.getFormControlFromFormGroup(this.commentForm, 'comment').value,
			mentionedUserIds: this.getFormControlFromFormGroup(this.commentForm, 'mentionedUserIds')
				.value,
		};

		this.projectService
			.addProjectComments(model)
			.subscribe({
				next: (result) => {
					this.getFormControlFromFormGroup(this.commentForm, 'comment').setValue('');
					this.getFormControlFromFormGroup(this.commentForm, 'mentionedUserIds').setValue([]);
					this.fetchComments();
					this.currentPage.set(1);
					this.fetchActivityLogs();
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isAddingCommentLoading.set(false);
			});
	}

	private setupForms() {
		this.commentForm = this.formBuilder.group({
			comment: ['', [Validators.required]],
			mentionedUserIds: [[]],
		});
	}
}
