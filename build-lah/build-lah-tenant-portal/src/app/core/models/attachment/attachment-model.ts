import { ListingRequestModel } from '../base.model';
import { AttachmentContentCategory, AttachmentModule, AttachmentSubModule } from './enum';

// request models
export interface GetAttachmentListingRequestModel {
	referenceId: string;
	module: AttachmentModule;
	subModule: AttachmentSubModule;
}

export interface UploadAttachmentRequestModel {
	file: File;
	referenceId: string;
	module: AttachmentModule;
	subModule: AttachmentSubModule;
	contentCategory?: string;
}

export interface BulkUploadAttachmentsRequestModel {
	files: FileList;
	referenceId: string;
	module: AttachmentModule;
	subModule: AttachmentSubModule;
	contentCategory?: string;
	folderId?: string | null;
}

export interface BulkDeleteAttachmentsRequestModel {
	attachmentIds: string[];
}

export interface BulkMoveAttachmentsRequestModel {
	attachmentIds: string[];
	newFolderId: string;
}

export interface CreateFolderRequestModel {
	name: string;
	parentFolderId?: string;
	referenceId: string;
	module: AttachmentModule;
	subModule?: AttachmentSubModule;
	color: string;
	contentCategory: AttachmentContentCategory;
}

export interface UpdateFolderRequestModel {
	name?: string;
	color?: string;
	contentCategory?: AttachmentContentCategory;
	isPinned?: boolean;
	displayOrder?: number;
}

export interface GetFolderContentsRequestModel extends ListingRequestModel {
	folderId?: string;
	referenceId?: string;
	module?: AttachmentModule;
	subModule?: AttachmentSubModule;
	contentCategory?: AttachmentContentCategory;
	onlyPinned?: boolean;
}

export interface MoveFolderRequestModel {
	targetParentFolderId?: string;
}

export interface GetFolderTreeRequestModel {
	referenceId: string;
	module: AttachmentModule;
	subModule?: AttachmentSubModule;
}

export interface BulkDownloadAttachmentsRequestModel {
	attachmentIds: string[];
}

// response models
export interface AttachmentResponseModel {
	id: string;
	displayName: string;
	fileName: string;
	downloadUrl: string;
	displayUrl: string;
	referenceId: string;
	module: AttachmentModule;
	subModule?: AttachmentSubModule;
	contentCategory?: string;
	fileSize: number;
	contentType: string;
	folderId?: string;
	folderName?: string;
	folderPath?: string;
	isPinned: boolean;
	createdBy: string;
	createdByName: string;
	createdAt: Date;
	modifiedAt?: Date;
	fileSizeFormatted: string;
	fileExtension: string;
}

export interface BulkAttachmentResponseModel {
	totalFiles: number;
	successCount: number;
	failureCount: number;
	results: BulkAttachmentResultModel[];
	allSuccessful: boolean;
	partialSuccess: boolean;
	allFailed: boolean;
}

export interface BulkAttachmentResultModel {
	fileName: string;
	success: boolean;
	data?: AttachmentResponseModel;
	errorMessage?: string;
}

export interface BulkDeleteAttachmentsResponseModel {
	totalAttachments: number;
	successCount: number;
	failureCount: number;
	results: BulkDeleteResultModel[];
	allSuccessful: boolean;
	partialSuccess: boolean;
	allFailed: boolean;
}

export interface BulkDeleteResultModel {
	attachmentId: string;
	success: boolean;
	errorMessage?: string;
}

export interface BulkMoveAttachmentsResponseModel {
	totalAttachments: number;
	successCount: number;
	failureCount: number;
	results: BulkMoveResultModel[];
}

export interface BulkMoveResultModel {
	attachmentId: string;
	success: boolean;
	errorMessage?: string;
}

export interface FolderContentsResponseModel {
	currentFolder: FolderResponseModel;
	breadcrumbs: BreadcrumbItemModel[];
	folders: FolderResponseModel[];
	files: AttachmentResponseModel[];
	pinnedFromSubfolders: AttachmentResponseModel[];
	totalFolders: number;
	totalFiles: number;
	totalPages: number;
	currentPage: number;
	canCreateFolder: boolean;
}

export interface FolderResponseModel {
	id: string;
	name: string;
	parentFolderId?: string;
	referenceId: string;
	module: AttachmentModule;
	subModule?: AttachmentSubModule;
	color: string;
	contentCategory: AttachmentContentCategory;
	isPinned: boolean;
	displayOrder: number;
	fileCount: number;
	subFolderCount: number;
	totalSize: number;
	totalSizeFormatted: string;
	createdAt: Date;
	modifiedAt?: Date;
}

export interface BreadcrumbItemModel {
	id: string;
	name: string;
	isRoot: boolean;
}

export interface FolderTreeNodeModel {
	id: string;
	name: string;
	parentFolderId?: string;
	referenceId: string;
	module: AttachmentModule;
	subModule?: AttachmentSubModule;
	color: string;
	isPinned: boolean;
	fileCount: number;
	subfolderCount: number;
	children: FolderTreeNodeModel[];
	level: number;
}
