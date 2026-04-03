import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import {
	AttachmentResponseModel,
	BulkAttachmentResponseModel,
	BulkDeleteAttachmentsRequestModel,
	BulkDeleteAttachmentsResponseModel,
	BulkMoveAttachmentsRequestModel,
	BulkUploadAttachmentsRequestModel,
	CreateFolderRequestModel,
	FolderContentsResponseModel,
	FolderResponseModel,
	FolderTreeNodeModel,
	GetAttachmentListingRequestModel,
	GetFolderContentsRequestModel,
	GetFolderTreeRequestModel,
	MoveFolderRequestModel,
	UpdateFolderRequestModel,
	UploadAttachmentRequestModel,
} from '../../models/attachment/attachment-model';
import { map, Observable } from 'rxjs';
import { ListingModel, ListingResponseModel, StandardResponseModel } from '../../models/base.model';
import { convertModelToHttpParams } from '../../utils/params-util';

@Injectable({
	providedIn: 'root',
})
export class AttachmentService {
	private route = environment.apiServer + '/attachments';
	private folderRoute = environment.apiServer + '/folders';

	constructor(private http: HttpClient) {}

	uploadAttachment(model: UploadAttachmentRequestModel): Observable<AttachmentResponseModel> {
		const formData = new FormData();
		formData.append('file', model.file);
		formData.append('referenceId', model.referenceId);
		formData.append('module', model.module.toString());
		if (model.subModule) {
			formData.append('subModule', model.subModule.toString());
		}
		if (model.contentCategory) {
			formData.append('contentCategory', model.contentCategory);
		}
		return this.http
			.post<StandardResponseModel<AttachmentResponseModel>>(this.route, formData)
			.pipe(
				// Extract the result from the standard response
				map((response) => response.result)
			);
	}

	bulkUploadAttachments(
		model: BulkUploadAttachmentsRequestModel
	): Observable<BulkAttachmentResponseModel> {
		const formData = new FormData();
		Array.from(model.files).forEach((file) => {
			formData.append('files', file);
		});
		formData.append('referenceId', model.referenceId);
		formData.append('module', model.module.toString());
		if (model.subModule) {
			formData.append('subModule', model.subModule.toString());
		}
		if (model.contentCategory) {
			formData.append('contentCategory', model.contentCategory);
		}
		if (model.folderId) {
			formData.append('folderId', model.folderId);
		}
		return this.http
			.post<StandardResponseModel<BulkAttachmentResponseModel>>(`${this.route}/bulk`, formData)
			.pipe(
				// Extract the result from the standard response
				map((response) => response.result)
			);
	}

	getAttachments(model: GetAttachmentListingRequestModel): Observable<AttachmentResponseModel[]> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<AttachmentResponseModel[]>>(this.route, {
				params,
			})
			.pipe(map((response) => response.result));
	}

	getAttachmentById(id: string): Observable<AttachmentResponseModel> {
		return this.http
			.get<StandardResponseModel<AttachmentResponseModel>>(`${this.route}/${id}`)
			.pipe(map((response) => response.result));
	}

	deleteAttachmentById(id: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(`${this.route}/${id}`)
			.pipe(map((response) => response.result));
	}

	bulkDeleteAttachments(
		model: BulkDeleteAttachmentsRequestModel
	): Observable<BulkDeleteAttachmentsResponseModel> {
		return this.http
			.delete<StandardResponseModel<BulkDeleteAttachmentsResponseModel>>(`${this.route}/bulk`, {
				body: model,
			})
			.pipe(map((response) => response.result));
	}

	moveAttachmentToFolder(id: string, newFolderId?: string): Observable<AttachmentResponseModel> {
		return this.http
			.post<StandardResponseModel<AttachmentResponseModel>>(
				`${this.route}/${id}/move?newFolderId=${newFolderId}`,
				{}
			)
			.pipe(map((response) => response.result));
	}

	bulkMoveAttachmentsToFolder(
		model: BulkMoveAttachmentsRequestModel
	): Observable<BulkAttachmentResponseModel> {
		return this.http
			.post<StandardResponseModel<BulkAttachmentResponseModel>>(`${this.route}/bulk/move`, model)
			.pipe(map((response) => response.result));
	}

	pinAttachment(id: string): Observable<AttachmentResponseModel> {
		return this.http
			.post<StandardResponseModel<AttachmentResponseModel>>(`${this.route}/${id}/pin`, {})
			.pipe(map((response) => response.result));
	}

	createFolder(model: CreateFolderRequestModel): Observable<FolderResponseModel> {
		return this.http
			.post<StandardResponseModel<FolderResponseModel>>(this.folderRoute, model)
			.pipe(map((response) => response.result));
	}

	updateFolder(id: string, model: UpdateFolderRequestModel): Observable<FolderResponseModel> {
		return this.http
			.put<StandardResponseModel<FolderResponseModel>>(`${this.folderRoute}/${id}`, model)
			.pipe(map((response) => response.result));
	}

	deleteFolder(id: string, isDeleteContents: boolean): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(
				`${this.folderRoute}/${id}?deleteContents=${isDeleteContents}`
			)
			.pipe(map((response) => response.result));
	}

	moveFolderToFolder(id: string, model: MoveFolderRequestModel): Observable<FolderResponseModel> {
		return this.http
			.post<StandardResponseModel<FolderResponseModel>>(`${this.folderRoute}/${id}/move`, model)
			.pipe(map((response) => response.result));
	}

	getFolderContents(model: GetFolderContentsRequestModel): Observable<FolderContentsResponseModel> {
		const params = convertModelToHttpParams(model);
		return this.http
			.get<StandardResponseModel<FolderContentsResponseModel>>(this.folderRoute + '/contents', {
				params,
			})
			.pipe(map((response) => response.result));
	}

	getFolderById(id: string): Observable<FolderResponseModel> {
		return this.http
			.get<StandardResponseModel<FolderResponseModel>>(`${this.folderRoute}/${id}`)
			.pipe(map((response) => response.result));
	}

	getFolderTree(model: GetFolderTreeRequestModel): Observable<FolderTreeNodeModel[]> {
		const params = convertModelToHttpParams(model);
		return this.http
			.get<StandardResponseModel<FolderTreeNodeModel[]>>(`${this.folderRoute}/tree`, {
				params,
			})
			.pipe(map((response) => response.result));
	}

	renameAttachment(id: string, newName: string): Observable<boolean> {
		return this.http
			.put<StandardResponseModel<boolean>>(`${this.route}/${id}`, { newDisplayName: newName })
			.pipe(map((response) => response.result));
	}
}
