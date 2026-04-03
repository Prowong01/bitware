import { ListingRequestModel } from '../base.model';
import { PaymentStageProgressModel } from '../payment/payment-model';
import { AttachmentResponseModel } from '../attachment/attachment-model';
import {
	DefectChecklistItemStatus,
	DocumentCategory,
	FormStatus,
	ProjectFormType,
	ProjectPaymentTimelineStatus,
	ProjectStatus,
	ProjectTimelineCategory,
	ProjectTimelineStatus,
	QuotationStatus,
	VarianceStatus,
} from './enum';

// request models
export interface GetQuotationsListingRequestModel extends ListingRequestModel {
	projectId?: string;
	leadId?: string;
	createdFrom?: Date;
	createdTo?: Date;
	status?: QuotationStatus;
}

export interface CreateOrUpdateQuotationRequestModel {
	leadId: string;
	quotationNo?: number;
	date: Date;
	remarks: string;
	deliveryOrderRemarks?: string;
	paymentTermId: string;
	bankDetailsId?: string;
	totalDiscountAmount: number | null;
	totalDiscountPercentage: number | null;
	totalAmount: number | null;
	rows: CreateRowRequestModel[];
}

export interface CreateQuotationTemplateRequestModel {
	templateName: string;
	paymentTermId: string;
	bankDetailsId: string;
	totalDiscountAmount: number;
	totalDiscountPercentage: number;
	totalAmount: number;
	rows: CreateRowRequestModel[];
}

export interface CreateRowRequestModel {
	id?: string;
	categoryId?: string;
	index: number;
	itemId?: string;
	itemName: string;
	parentRowId?: string;
	isSubHeading: boolean;
	description: string;
	quantity?: number;
	unit?: string;
	costPerUnit?: number;
	unitPrice?: number;
	discountAmount?: number;
	discountPercentage?: number;
	taxPercentage?: number;
	amount?: number;
	remarks?: string;
	isHighlight: boolean;
	complimentaryGift?: boolean;
}

export interface AssignProjectRequestModel {
	userId?: string;
}

export interface CreateVarianceOrderRequestModel {
	projectId: string;
	description: string;
	remarks?: string;
	discountPercentage?: number;
	discountAmount?: number;
	showDiscountColumn: boolean;
	showTaxColumn: boolean;
	rows: VarianceOrderRowRequestModel[];
}

export interface GetVarianceOrdersRequestModel extends ListingRequestModel {
	status?: VarianceStatus;
}

export interface RejectVarianceOrderRequestModel {
	reason: string;
}

export interface UpdateVarianceOrderRequestModel {
	description: string;
	remarks?: string;
	discountPercentage?: number;
	discountAmount?: number;
	showDiscountColumn: boolean;
	showTaxColumn: boolean;
	rows: VarianceOrderRowRequestModel[];
}

export interface VarianceOrderRowRequestModel {
	categoryId?: string;
	index: number;
	parentRowId?: string;
	isSubHeading: boolean;
	description: string;
	quantity?: number;
	unit?: string;
	costPerUnit?: number;
	unitPrice?: number;
	discountPercentage?: number;
	discountAmount?: number;
	itemId?: string;
	itemName: string;
	taxPercentage?: number;
	amount?: number;
	remarks?: string;
	complimentaryGift?: boolean;
	isHighlight: boolean;
	isOmission: boolean;
}

export interface ProjectActivityLogRequestModel extends ListingRequestModel {
	projectId: string;
}

export interface ProjectAttachmentListingRequestModel extends ListingRequestModel {
	projectId: string;
	category?: DocumentCategory;
	uploadedFrom?: Date;
	uploadedTo?: Date;
}

export interface UploadProjectAttachmentRequestModel {
	projectId: string;
	type: DocumentType;
	category: DocumentCategory;
	files: File[];
}

export interface ProjectCommentListingRequestModel {
	projectId: string;
}

export interface AddProjectCommentRequestModel {
	projectId: string;
	comment: string;
	mentionedUserIds: string[];
}

export interface ProjectConstructionProgressListingRequestModel extends ListingRequestModel {
	projectId: string;
	dateFrom?: Date;
	dateTo?: Date;
	isDraft?: boolean;
	formType?: ProjectFormType;
}

export interface ProjectListingRequestModel extends ListingRequestModel {
	projectStatus?: ProjectStatus;
	projectCloseStartDate?: Date;
	projectCloseEndDate?: Date;
	contractStartValue?: number;
	contractEndValue?: number;
	vendorId?: string;
}

export interface GetAllProjectsRequestModel {
	canCreateInvoice?: boolean;
	canCreatePayment?: boolean;
}

export interface ProjectPaymentTimelineListingRequestModel extends ListingRequestModel {
	projectId: string;
	status?: ProjectPaymentTimelineStatus;
}

export interface AddProjectPaymentTimelineRequestModel {
	projectId: string;
	projectPaymentTermStageId: string;
	description: string;
	dueDate?: Date;
	status: ProjectPaymentTimelineStatus;
	remark: string;
}

export interface CreateProjectTaskBoardRequestModel {
	projectId: string;
	taskBoardName: string;
}

export interface CreateProjectTaskBoardItemRequestModel {
	taskBoardId: string;
	isHeader: boolean;
	headerText?: string;
	taskName?: string;
	isDone: boolean;
	dueDateTime?: Date;
	assigneeUserIds?: string[];
	displayOrder: number;
}

export interface UpdateProjectTaskBoardItemRequestModel {
	taskBoardId: string;
	isHeader: boolean;
	headerText?: string;
	taskName?: string;
	isDone: boolean;
	dueDateTime?: Date;
	assigneeUserIds?: string[];
	displayOrder: number;
}

export interface RearrangeProjectTaskBoardItemsRequestModel {
	taskBoardId: string;
	items: RearrangeTaskBoardItemModel[];
}

export interface TimelineListingRequestModel extends ListingRequestModel {
	projectId: string;
	status?: ProjectTimelineStatus;
}

export interface AddProjectTimelineRequestModel {
	projectId: string;
	category: ProjectTimelineCategory;
	description: string;
	startAt: Date;
	endAt: Date;
	status: ProjectTimelineStatus;
	remarks: string;
}

export interface UpdateProjectHandlersRequestModel {
	projectId: string;
	handlerUserIds: string[];
}

export interface VoidVarianceOrderRequestModel {
	reason: string;
}

export interface CreateWarrantyFormRequestModel {
	projectId: string;
	clientName: string;
	contactName: string;
	contactAddress: string;
	projectCode: string;
	consultantUserId: string;
	requiredWorkingDays: number;
	dateOfHandover: Date;
	warrantyValidUntilDate: Date;
}

export interface CreateHandoverFormRequestModel {
	projectId: string;
	clientName: string;
	contactName: string;
	contactAddress: string;
	projectCode: string;
	consultantUserId: string;
	requiredWorkingDays: number;
}

export interface CreateSiteUpdateFormRequestModel {
	projectId: string;
	projectManagerId: string;
	updates: SiteUpdateAttachmentModel[];
}

export interface SiteUpdateAttachmentModel {
	files: File[];
	remarks: string;
}

export interface DefectChecklistItemRequestModel {
	checklistName: string;
	beforeAttachments?: File[];
	beforeExisting?: DefectChecklistAttachmentResponseModel[];
	beforeRemarks?: string;
	afterAttachments?: File[];
	afterExisting?: DefectChecklistAttachmentResponseModel[];
	afterRemarks?: string;
	checklistStatus: DefectChecklistItemStatus;
}

export interface UpsertDefectChecklistFormRequestModel {
	projectId: string;
	projectName: string;
	status?: number;
	checklist: DefectChecklistItemRequestModel[];
}

export interface DefectChecklistAttachmentResponseModel {
	attachmentId: string;
	displayUrl: string;
	fileName: string;
}

export interface SiteUpdateItemResponseModel {
	pictures: AttachmentResponseModel[];
	remarks: string;
}

export interface SiteUpdateFormDetailResponseModel {
	id: string;
	projectId: string;
	projectManagerId: string;
	parsedUpdates: SiteUpdateItemResponseModel[];
	createdAt: Date;
	createdBy: string;
	documentAttachmentId?: string;
	documentDownloadUrl?: string;
	documentFileName?: string;
	status: FormStatus;
}

export interface DefectChecklistItemResponseModel {
	checklistName: string;
	beforeAttachments?: DefectChecklistAttachmentResponseModel[];
	beforeRemarks?: string;
	afterAttachments?: DefectChecklistAttachmentResponseModel[];
	afterRemarks?: string;
	checklistStatus: DefectChecklistItemStatus;
}

export interface DefectChecklistFormDetailResponseModel {
	id: string;
	projectId: string;
	projectName: string;
	status?: number;
	checklist: DefectChecklistItemResponseModel[];
	createdAt: Date;
	createdBy: string;
}

export interface RenameProjectTaskBoardRequestModel {
	name: string;
}

export interface ProjectAttachmentCommentListingRequestModel extends ListingRequestModel {
	attachmentId: string;
	createdFrom?: Date;
	createdTo?: Date;
}

export interface AddProjectAttachmentCommentRequestModel {
	attachmentId: string;
	comment: string;
	mentionedUserIds: string[];
}

// response models
export interface CreateOrUpdateQuotationResponseModel {
	quotationId: string;
}

export interface GetQuotationListingResponseModel {
	id: string;
	quotationCode: string;
	propertyName: string;
	totalAmount: number;
	status: QuotationStatus;
	createdAt: Date;
	modifiedAt?: Date;
	createdBy: string;
	createdByName: string;
	leadId: string;
}

export interface GetQuotationResponseModel {
	id: string;
	quotationNo: number;
	quotationCode: string;
	leadId: string;
	paymentTermId: string;
	bankDetailsId?: string;
	propertyName: string;
	location: string;
	status: QuotationStatus;
	totalAmount: number;
	discountAmount: number;
	discountPercentage: number;
	createdAt: Date;
	remarks: string;
	deliveryOrderRemarks: string;
	rows: GetRowResponseModel[];
}

export interface GetQuotationTemplateResponseModel {
	id: string;
	templateName: string;
}

export interface GetRowResponseModel {
	id: string;
	categoryId?: string;
	index: number;
	itemId?: string;
	itemName: string;
	parentRowId?: string;
	isSubHeading: boolean;
	description: string;
	quantity?: number;
	unit?: string;
	costPerUnit?: number;
	unitPrice?: number;
	discountAmount?: number;
	discountPercentage?: number;
	taxPercentage?: number;
	amount?: number;
	remarks?: string;
	isHighlight: boolean;
	complimentaryGift?: boolean;
}

export interface VarianceOrderListingResponseModel {
	id: string;
	varianceCode: string;
	itemsSummary: string;
	clientName: string;
	personInCharge: string;
	modifiedAt?: Date;
	status: VarianceStatus;
	createdBy: string;
	createdByName: string;
	totalAmount: number;
	createdAt: Date;
}

export interface VarianceOrderResponseModel {
	id: string;
	projectId: string;
	projectCode: string;
	projectName: string;
	varianceNumber: string;
	varianceCode: string;
	description: string;
	remarks?: string;
	totalAmount: number;
	discountPercentage?: number;
	discountAmount?: number;
	showDiscountColumn: boolean;
	showTaxColumn: boolean;
	status: VarianceStatus;
	submittedDate?: Date;
	approvedDate?: Date;
	rejectedDate?: Date;
	rejectionReason: string;
	voidedBy?: string;
	voidedByName: string;
	voidedDate?: Date;
	voidReason: string;
	createdAt: Date;
	modifiedAt?: Date;
	createdBy: string;
	createdByName: string;
	rows: VarianceOrderRowResponseModel[];
}

export interface VarianceOrderRowResponseModel {
	id: string;
	categoryId?: string;
	index: number;
	parentRowId?: string;
	isSubHeading: boolean;
	description: string;
	quantity?: number;
	unit?: string;
	costPerUnit?: number;
	unitPrice?: number;
	discountPercentage?: number;
	discountAmount?: number;
	itemId?: string;
	itemName: string;
	taxPercentage?: number;
	amount?: number;
	remarks: string;
	complimentaryGift?: boolean;
	isHighlight: boolean;
	isOmission: boolean;
}

export interface ProjectActivityLogResponseModel {
	description: string;
	timestamp: Date;
	userName: string;
}

export interface ProjectAttachmentListingResponseModel {
	id: string;
	fileName: string;
	projectName: string;
	documentType: DocumentType;
	documentCategory: DocumentCategory;
	uploadedBy: string;
	dateUploaded: Date;
	url: string;
}

export interface ProjectAttachmentDetailResponseModel {
	fileName: string;
	projectName: string;
	documentType: DocumentType;
	documentCategory: DocumentCategory;
	uploadedBy: string;
	dateUploaded: Date;
	url: string;
}

export interface ProjectCommentListingResponseModel {
	id: string;
	projectId: string;
	commentedBy: string;
	commentedByName: string;
	comment: string;
	createdAt: Date;
	modifiedAt?: Date;
	mentionedUsers: MentionedUserInfoModel[];
}

export interface ProjectConstructionProgressListingResponseModel {
	id: string;
	projectId: string;
	createdAt: Date;
	createdByName: string;
	documentAttachmentId?: string;
	documentDownloadUrl?: string;
	documentFileName?: string;
	status: FormStatus;
	type: ProjectFormType;
}

export interface ProjectConstructionProgressItemResponseModel {
	type: ProjectFormType;
	date: Date;
	documentName: string;
	documentUrl?: string;
	createdBy: string;
}

export interface ProjectDetailResponseModel {
	projectCode: string;
	projectName: string;
	address: string;
	startedAt: Date;
	leadId: string;
	quotationId: string;
	projectProgress: number;
	currentProgress: string;
	buildWorksStartedAt?: Date;
	estimatedCompletionDate?: Date;
	designShortcuts: ProjectAttachmentSummaryModel[];
	handlers: ProjectHandlerResponseModel[];
	totalContractValue: number;
	clientBudget?: number;
	canCreateInvoice: boolean;
	canAddHandoverForm: boolean;
	canAddWarrantyForm: boolean;
	canAddDefectChecklistForm: boolean;
	canAddSiteUpdateForm: boolean;
	isHandler: boolean;
	constructionProgress: ProjectConstructionProgressItemResponseModel[];
}

export interface ProjectListingResponseModel {
	id: string;
	isPinned: boolean;
	isFavourite: boolean;
	isHandler: boolean;
	projectCode: string;
	projectName: string;
	clientName: string;
	projectProgress: number;
	currentProgress: string;
	amount: number;
	projectStatus: ProjectStatus;
	projectCloseDate: Date;
	canCreateInvoice: boolean;
}

export interface ProjectPaymentTimelineResponseModel {
	id: string;
	projectId: string;
	projectPaymentTermStageId: string;
	stageNumber: number;
	stageMilestone: string;
	stagePercentage: number;
	description: string;
	dueDate?: Date;
	status: ProjectPaymentTimelineStatus;
	remark: string;
	createdAt: Date;
	modifiedAt?: Date;
}

export interface ProjectTaskBoardItemResponseModel {
	id: string;
	taskBoardId: string;
	isHeader: boolean;
	headerText?: string;
	taskName?: string;
	isDone: boolean;
	dueDateTime?: Date;
	assignees: ProjectTaskBoardItemAssigneeResponseModel[];
	displayOrder: number;
	createdAt: Date;
	modifiedAt?: Date;
}

export interface ProjectTaskBoardItemAssigneeResponseModel {
	userId: string;
	userName: string;
	userProfilePictureUrl?: string;
}

export interface ProjectTaskBoardResponseModel {
	id: string;
	projectId: string;
	taskBoardName: string;
	taskBoardItems: ProjectTaskBoardItemResponseModel[];
	createdAt: Date;
	modifiedAt?: Date;
}

export interface ProjectTimelineResponseModel {
	id: string;
	projectId: string;
	category: ProjectTimelineCategory;
	description: string;
	startAt: Date;
	endAt: Date;
	status: ProjectTimelineStatus;
	remarks: string;
	createdAt: Date;
	modifiedAt?: Date;
}

export interface ProjectHandlerResponseModel {
	id: string;
	projectId: string;
	userId: string;
	userName: string;
	userEmail: string;
	userProfilePictureUrl?: string;
	createdAt: Date;
}

export interface WarrantyFormDetailResponseModel {
	id: string;
	projectId: string;
	clientName: string;
	contactName: string;
	contactAddress: string;
	createdAt: Date;
	projectCode: string;
	consultantUserId: string;
	requiredWorkingDays: number;
	dateOfHandover: Date;
	warrantyValidUntilDate: Date;
	createdBy: string;
	documentUrl?: string;
	status: FormStatus;
}

export interface HandoverFormDetailResponseModel {
	id: string;
	projectId: string;
	clientName: string;
	contactName: string;
	contactAddress: string;
	createdAt: Date;
	projectCode: string;
	consultantUserId: string;
	requiredWorkingDays: number;
	createdBy: string;
	documentUrl?: string;
	status: FormStatus;
}

export interface ProjectAttachmentCommentListingResponseModel {
	id: string;
	attachmentId: string;
	commentedBy: string;
	commentedByName: string;
	commentedByProfilePictureUrl?: string;
	comment: string;
	createdAt: Date;
	mentionedUsers: MentionedUserInfoModel[];
}

// sub models
export interface VarianceOrderSummaryModel {
	varianceOrderId: string;
	varianceCode: string;
	status: VarianceStatus;
	amount: number;
}

export interface ProjectAttachmentSummaryModel {
	attachmentId: string;
	name: string;
	type: string;
}

export interface ConstructionProgressModel {
	description: string;
	uploadDate: Date;
	author: string;
	constructionProgressDocuments: ConstructionProgressDocumentModel[];
}

export interface ConstructionProgressDocumentModel {
	url: string;
	name: string;
	type: DocumentType;
}

export interface RearrangeTaskBoardItemModel {
	taskBoardItemId: string;
	displayOrder: number;
}

export interface MentionedUserInfoModel {
	userId: string;
	userName: string;
	userProfilePictureUrl?: string;
}
