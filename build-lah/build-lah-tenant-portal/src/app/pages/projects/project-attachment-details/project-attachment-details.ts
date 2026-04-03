import { Component, Input, signal, WritableSignal } from '@angular/core';
import {
	AddProjectAttachmentCommentRequestModel,
	ProjectAttachmentCommentListingRequestModel,
	ProjectAttachmentCommentListingResponseModel,
	ProjectDetailResponseModel,
} from '../../../core/models/project/project-model';
import { NgbActiveOffcanvas } from '@ng-bootstrap/ng-bootstrap';
import { AttachmentService } from '../../../core/services/api/attachment.service';
import { ErrorService } from '../../../core/services/error.service';
import { AttachmentResponseModel } from '../../../core/models/attachment/attachment-model';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { MetaData } from '../../../shared/components/data-display/meta-data/meta-data';
import { MetaDataDetails } from '../../../core/models/ui/meta-data';
import { TableColumnType } from '../../../core/models/ui/enum';
import { format } from 'date-fns';
import { RenameFile } from '../../../shared/components/file-management/rename-file/rename-file';
import { DeleteAttachment } from '../../../shared/components/file-management/delete-attachment/delete-attachment';
import { PopupService } from '../../../shared/services/popup.service';
import {
	AttachmentSubModule,
	AttachmentSubModuleDescription,
} from '../../../core/models/attachment/enum';
import { Comments } from '../../../shared/components/comments/comments/comments';
import { ProjectService } from '../../../core/services/api/project.service';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TenantService } from '../../../core/services/api/tenant.service';
import { CommentModel } from '../../../core/models/ui/comment';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';

@Component({
	selector: 'app-project-attachment-details',
	imports: [Button, MetaData, Comments],
	templateUrl: './project-attachment-details.html',
	styleUrl: './project-attachment-details.scss',
})
export class ProjectAttachmentDetails {
	@Input() attachmentId: string | null = null;
	@Input() project: ProjectDetailResponseModel | null = null;
	data: WritableSignal<AttachmentResponseModel | null> = signal(null);
	metaData: WritableSignal<MetaDataDetails[]> = signal([]);
	comments: WritableSignal<CommentModel[]> = signal([]);
	commentForm: FormGroup;
	userDropdownOptions: DropdownMenuOption[] = [];
	isAddingCommentLoading: WritableSignal<boolean> = signal(false);
	currentPage: WritableSignal<number> = signal(1);
	totalItems: WritableSignal<number> = signal(0);
	itemsPerPage: WritableSignal<number> = signal(100);
	sortBy: WritableSignal<string> = signal('CreatedAt');
	isOrderDesc: WritableSignal<boolean> = signal(true);

	getFormControlFromFormGroup = getFormControlFromFormGroup;

	constructor(
		private activeOffcanvas: NgbActiveOffcanvas,
		private attachmentService: AttachmentService,
		private errorService: ErrorService,
		private popupService: PopupService,
		private projectService: ProjectService,
		private formBuilder: FormBuilder,
		private tenantService: TenantService
	) {}

	ngOnInit() {
		this.fetchData();
		this.fetchTenantUsers();
		this.setupForms();
		this.fetchComments();
	}

	fetchData() {
		if (!this.attachmentId) return;

		this.attachmentService.getAttachmentById(this.attachmentId!).subscribe({
			next: (response) => {
				this.data.set(response);
				this.buildMetaData();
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

	buildMetaData() {
		this.metaData.set([
			{
				type: TableColumnType.default,
				label: 'Photo Name',
				value: this.data()?.displayName || '-',
			},
			{
				type: TableColumnType.default,
				label: 'Project Title',
				value: this.project?.projectName || '-',
			},
			{
				type: TableColumnType.default,
				label: 'Type',
				value: AttachmentSubModuleDescription[this.data()?.subModule] || '-',
			},
			{
				type: TableColumnType.default,
				label: 'Uploaded By',
				value: this.data()?.createdByName || '-',
			},
			{
				type: TableColumnType.date,
				label: 'Date Uploaded',
				value: format(this.data()?.createdAt, 'd MMM y') || '-',
			},
		]);
	}

	onOpenEdit() {
		const popup = this.popupService.openCustom(RenameFile);
		popup.componentInstance.attachmentId = this.attachmentId;
		popup.componentInstance.currentName = this.data()?.displayName || '';
		popup.result.then((result) => {
			if (result == 'delete') {
				this.onOpenDelete();
			} else {
				this.fetchData();
			}
		});
	}

	onOpenDelete() {
		const popup = this.popupService.openCustom(DeleteAttachment);
		popup.componentInstance.attachmentId = this.attachmentId;
		popup.result.then(() => {
			this.activeOffcanvas.close();
		});
	}

	onClose() {
		this.activeOffcanvas.close();
	}

	fetchComments() {
		if (!this.attachmentId) return;
		const commentModel: ProjectAttachmentCommentListingRequestModel = {
			attachmentId: this.attachmentId!,
			keywords: '',
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			currentPage: this.currentPage(),
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
		};

		this.projectService.getProjectAttachmentCommentListing(commentModel).subscribe({
			next: (result) => {
				this.comments.set(
					result.data.map((item) => ({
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

	onAddComment() {
		if (!this.attachmentId) return;

		const model: AddProjectAttachmentCommentRequestModel = {
			attachmentId: this.attachmentId,
			comment: this.getFormControlFromFormGroup(this.commentForm, 'comment').value,
			mentionedUserIds: this.getFormControlFromFormGroup(this.commentForm, 'mentionedUserIds')
				.value,
		};

		this.projectService
			.addProjectAttachmentComment(model)
			.subscribe({
				next: (result) => {
					this.getFormControlFromFormGroup(this.commentForm, 'comment').setValue('');
					this.getFormControlFromFormGroup(this.commentForm, 'mentionedUserIds').setValue([]);
					this.fetchComments();
					this.currentPage.set(1);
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
