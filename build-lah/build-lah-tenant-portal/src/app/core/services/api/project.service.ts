import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import {
	AddProjectAttachmentCommentRequestModel,
	AddProjectCommentRequestModel,
	AddProjectPaymentTimelineRequestModel,
	AddProjectTimelineRequestModel,
	AssignProjectRequestModel,
	CreateHandoverFormRequestModel,
	CreateOrUpdateQuotationRequestModel,
	CreateOrUpdateQuotationResponseModel,
	CreateProjectTaskBoardItemRequestModel,
	CreateProjectTaskBoardRequestModel,
	CreateQuotationTemplateRequestModel,
	CreateSiteUpdateFormRequestModel,
	CreateVarianceOrderRequestModel,
	CreateWarrantyFormRequestModel,
	UpsertDefectChecklistFormRequestModel,
	DefectChecklistFormDetailResponseModel,
	GetAllProjectsRequestModel,
	GetQuotationListingResponseModel,
	GetQuotationResponseModel,
	GetQuotationsListingRequestModel,
	GetQuotationTemplateResponseModel,
	GetVarianceOrdersRequestModel,
	HandoverFormDetailResponseModel,
	ProjectActivityLogRequestModel,
	ProjectActivityLogResponseModel,
	ProjectAttachmentCommentListingRequestModel,
	ProjectAttachmentCommentListingResponseModel,
	ProjectAttachmentDetailResponseModel,
	ProjectAttachmentListingRequestModel,
	ProjectAttachmentListingResponseModel,
	ProjectCommentListingRequestModel,
	ProjectCommentListingResponseModel,
	ProjectConstructionProgressListingRequestModel,
	ProjectConstructionProgressListingResponseModel,
	ProjectDetailResponseModel,
	ProjectHandlerResponseModel,
	ProjectListingRequestModel,
	ProjectListingResponseModel,
	ProjectPaymentTimelineListingRequestModel,
	ProjectPaymentTimelineResponseModel,
	ProjectTaskBoardResponseModel,
	ProjectTimelineResponseModel,
	RearrangeProjectTaskBoardItemsRequestModel,
	RenameProjectTaskBoardRequestModel,
	SiteUpdateFormDetailResponseModel,
	TimelineListingRequestModel,
	UpdateProjectHandlersRequestModel,
	UpdateProjectTaskBoardItemRequestModel,
	UpdateVarianceOrderRequestModel,
	UploadProjectAttachmentRequestModel,
	VarianceOrderListingResponseModel,
	VarianceOrderResponseModel,
	WarrantyFormDetailResponseModel,
} from '../../models/project/project-model';
import { convertModelToFormData, convertModelToHttpParams } from '../../utils/params-util';
import { map, Observable } from 'rxjs';
import { ListingModel, StandardResponseModel } from '../../models/base.model';
import { BulkDownloadAttachmentsRequestModel } from '../../models/attachment/attachment-model';

@Injectable({
	providedIn: 'root',
})
export class ProjectService {
	private route = environment.apiServer + '/projects';

	constructor(private http: HttpClient) {}

	getQuotations(
		model: GetQuotationsListingRequestModel
	): Observable<ListingModel<GetQuotationListingResponseModel>> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ListingModel<GetQuotationListingResponseModel>>>(
				this.route + '/quotation',
				{ params }
			)
			.pipe(map((response: any) => response.result));
	}

	createQuotation(
		model: CreateOrUpdateQuotationRequestModel
	): Observable<CreateOrUpdateQuotationResponseModel> {
		return this.http
			.post<StandardResponseModel<CreateOrUpdateQuotationResponseModel>>(
				this.route + '/quotation',
				model
			)
			.pipe(map((response) => response.result));
	}

	editQuotationById(id: string, model: CreateOrUpdateQuotationRequestModel): Observable<boolean> {
		return this.http
			.put<StandardResponseModel<boolean>>(`${this.route}/quotation/${id}`, model)
			.pipe(map((response) => response.result));
	}

	exportQuotations(model: GetQuotationsListingRequestModel): Observable<File> {
		return this.http
			.post(this.route + '/quotation/export', model, {
				responseType: 'blob',
			})
			.pipe(map((response: Blob) => response as File));
	}

	getQuotationById(id: string): Observable<GetQuotationResponseModel> {
		return this.http
			.get<StandardResponseModel<GetQuotationResponseModel>>(`${this.route}/quotation/${id}`)
			.pipe(map((response) => response.result));
	}

	updateQuotationById(id: string, model: CreateOrUpdateQuotationRequestModel): Observable<boolean> {
		return this.http
			.put<StandardResponseModel<boolean>>(`${this.route}/quotation/${id}`, model)
			.pipe(map((response) => response.result));
	}

	submitQuotationById(id: string): Observable<boolean> {
		return this.http
			.put<StandardResponseModel<boolean>>(`${this.route}/quotation/${id}/submit`, {})
			.pipe(map((response) => response.result));
	}

	createQuotationTemplate(model: CreateQuotationTemplateRequestModel): Observable<boolean> {
		return this.http
			.post<StandardResponseModel<boolean>>(this.route + '/quotation/templates', model)
			.pipe(map((response) => response.result));
	}

	getQuotationTemplates(): Observable<GetQuotationTemplateResponseModel[]> {
		return this.http
			.get<StandardResponseModel<GetQuotationTemplateResponseModel[]>>(
				this.route + '/quotation/templates'
			)
			.pipe(map((response) => response.result));
	}

	getQuotationTemplateById(id: string): Observable<GetQuotationResponseModel> {
		return this.http
			.get<StandardResponseModel<GetQuotationResponseModel>>(
				this.route + '/quotation/templates/' + id
			)
			.pipe(map((response) => response.result));
	}

	deleteQuotationTemplateById(id: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(this.route + '/quotation/templates/' + id)
			.pipe(map((response) => response.result));
	}

	confirmProject(id: string): Observable<string> {
		return this.http
			.post<StandardResponseModel<string>>(this.route + `/confirm/` + id, {})
			.pipe(map((response) => response.result));
	}

	getProjectListing(
		model: ProjectListingRequestModel
	): Observable<ListingModel<ProjectListingResponseModel>> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ListingModel<ProjectListingResponseModel>>>(
				this.route + '/listing',
				{
					params,
				}
			)
			.pipe(map((response) => response.result));
	}

	getAllProjects(model?: GetAllProjectsRequestModel): Observable<ProjectListingResponseModel[]> {
		const params = model ? convertModelToHttpParams(model) : undefined;

		return this.http
			.get<StandardResponseModel<ProjectListingResponseModel[]>>(this.route + '/all', {
				params,
			})
			.pipe(map((response) => response.result));
	}

	getProjectById(id: string): Observable<ProjectDetailResponseModel> {
		return this.http
			.get<StandardResponseModel<ProjectDetailResponseModel>>(this.route + '/' + id)
			.pipe(map((response) => response.result));
	}

	getProjectHandlers(projectId: string): Observable<ProjectHandlerResponseModel[]> {
		return this.http
			.get<StandardResponseModel<ProjectHandlerResponseModel[]>>(
				this.route + `/${projectId}/handlers`
			)
			.pipe(map((response) => response.result));
	}

	updateProjectHandlers(
		projectId: string,
		model: UpdateProjectHandlersRequestModel
	): Observable<boolean> {
		return this.http
			.put<StandardResponseModel<boolean>>(this.route + `/${projectId}/handlers`, model)
			.pipe(map((response) => response.result));
	}

	getProjectActivityLogs(
		model: ProjectActivityLogRequestModel
	): Observable<ListingModel<ProjectActivityLogResponseModel>> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ListingModel<ProjectActivityLogResponseModel>>>(
				this.route + `/activity-log/listing`,
				{
					params,
				}
			)
			.pipe(map((response) => response.result));
	}

	getProjectComments(
		model: ProjectCommentListingRequestModel
	): Observable<ProjectCommentListingResponseModel[]> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ProjectCommentListingResponseModel[]>>(
				this.route + `/comments/listing`,
				{
					params,
				}
			)
			.pipe(map((response) => response.result));
	}

	addProjectComments(model: AddProjectCommentRequestModel): Observable<boolean> {
		return this.http
			.post<StandardResponseModel<boolean>>(this.route + `/comments`, model)
			.pipe(map((response) => response.result));
	}

	createProjectTaskBoards(model: CreateProjectTaskBoardRequestModel): Observable<boolean> {
		return this.http
			.post<StandardResponseModel<boolean>>(this.route + `/task-board`, model)
			.pipe(map((response) => response.result));
	}

	renameProjectTaskBoard(
		taskBoardId: string,
		model: RenameProjectTaskBoardRequestModel
	): Observable<boolean> {
		return this.http
			.put<StandardResponseModel<boolean>>(
				this.route + `/task-board/` + taskBoardId + '/rename',
				model
			)
			.pipe(map((response) => response.result));
	}

	getAllProjectTaskBoards(projectId: string): Observable<ProjectTaskBoardResponseModel[]> {
		return this.http
			.get<StandardResponseModel<ProjectTaskBoardResponseModel[]>>(
				this.route + `/${projectId}/task-boards`
			)
			.pipe(map((response) => response.result));
	}

	deleteProjectTaskBoard(taskBoardId: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(this.route + `/task-board/` + taskBoardId)
			.pipe(map((response) => response.result));
	}

	addProjectTaskBoardItem(model: CreateProjectTaskBoardItemRequestModel): Observable<boolean> {
		return this.http
			.post<StandardResponseModel<boolean>>(this.route + `/task-board-item`, model)
			.pipe(map((response) => response.result));
	}

	updateProjectTaskBoardItem(
		taskBoardItemId: string,
		model: UpdateProjectTaskBoardItemRequestModel
	): Observable<boolean> {
		return this.http
			.put<StandardResponseModel<boolean>>(
				this.route + `/task-board-item/` + taskBoardItemId,
				model
			)
			.pipe(map((response) => response.result));
	}

	deleteProjectTaskBoardItem(taskBoardItemId: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(this.route + `/task-board-item/` + taskBoardItemId)
			.pipe(map((response) => response.result));
	}

	rearrangeProjectTaskBoardItems(
		taskBoardId: string,
		model: RearrangeProjectTaskBoardItemsRequestModel
	): Observable<boolean> {
		return this.http
			.put<StandardResponseModel<boolean>>(
				this.route + `/task-board/${taskBoardId}/items/rearrange`,
				model
			)
			.pipe(map((response) => response.result));
	}

	getProjectTimelineListing(
		model: TimelineListingRequestModel
	): Observable<ListingModel<ProjectTimelineResponseModel>> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ListingModel<ProjectTimelineResponseModel>>>(
				this.route + `/timeline/listing`,
				{
					params,
				}
			)
			.pipe(map((response) => response.result));
	}

	exportProjectTimelines(model: ProjectPaymentTimelineListingRequestModel): Observable<File> {
		return this.http
			.post(`${this.route}/timeline/export`, model, {
				responseType: 'blob',
			})
			.pipe(map((response) => response as File));
	}

	addProjectTimeline(model: AddProjectTimelineRequestModel): Observable<boolean> {
		return this.http
			.post<StandardResponseModel<boolean>>(this.route + `/timeline`, model)
			.pipe(map((response) => response.result));
	}

	editProjectTimeline(
		timelineId: string,
		model: AddProjectTimelineRequestModel
	): Observable<boolean> {
		return this.http
			.put<StandardResponseModel<boolean>>(this.route + `/timeline/` + timelineId, model)
			.pipe(map((response) => response.result));
	}

	deleteProjectTimeline(timelineId: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(this.route + `/timeline/` + timelineId)
			.pipe(map((response) => response.result));
	}

	getProjectPaymentTimelineListing(
		model: ProjectPaymentTimelineListingRequestModel
	): Observable<ListingModel<ProjectPaymentTimelineResponseModel>> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ListingModel<ProjectPaymentTimelineResponseModel>>>(
				this.route + `/payment-timeline/listing`,
				{
					params,
				}
			)
			.pipe(map((response) => response.result));
	}

	addProjectPaymentTimeline(model: AddProjectPaymentTimelineRequestModel): Observable<boolean> {
		return this.http
			.post<StandardResponseModel<boolean>>(this.route + `/payment-timeline`, model)
			.pipe(map((response) => response.result));
	}

	editProjectPaymentTimeline(
		timelineId: string,
		model: AddProjectPaymentTimelineRequestModel
	): Observable<boolean> {
		return this.http
			.put<StandardResponseModel<boolean>>(this.route + `/payment-timeline/` + timelineId, model)
			.pipe(map((response) => response.result));
	}

	deleteProjectPaymentTimeline(timelineId: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(this.route + `/payment-timeline/` + timelineId)
			.pipe(map((response) => response.result));
	}

	getProjectAttachmentById(attachmentId: string): Observable<ProjectAttachmentDetailResponseModel> {
		return this.http
			.get<StandardResponseModel<ProjectAttachmentDetailResponseModel>>(
				this.route + `/attachment/` + attachmentId
			)
			.pipe(map((response) => response.result));
	}

	getProjectAttachments(
		model: ProjectAttachmentListingRequestModel
	): Observable<ListingModel<ProjectAttachmentListingResponseModel>> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ListingModel<ProjectAttachmentListingResponseModel>>>(
				this.route + `/attachment/listing`,
				{
					params,
				}
			)
			.pipe(map((response) => response.result));
	}

	bulkDownloadProjectAttachments(model: BulkDownloadAttachmentsRequestModel): Observable<File[]> {
		return this.http
			.post<StandardResponseModel<File[]>>(this.route + `/attachment/bulk-download`, model)
			.pipe(map((response) => response.result));
	}

	uploadProjectAttachment(model: UploadProjectAttachmentRequestModel): Observable<boolean> {
		return this.http
			.post<StandardResponseModel<boolean>>(this.route + `/attachment/upload`, model)
			.pipe(map((response) => response.result));
	}

	deleteProjectAttachment(attachmentId: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(this.route + `/attachment/` + attachmentId)
			.pipe(map((response) => response.result));
	}

	getProjectConstructionProgresses(
		model: ProjectConstructionProgressListingRequestModel
	): Observable<ListingModel<ProjectConstructionProgressListingResponseModel>> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ListingModel<ProjectConstructionProgressListingResponseModel>>>(
				this.route + `/construction-progress/listing`,
				{
					params,
				}
			)
			.pipe(map((response) => response.result));
	}

	createVarianceOrder(
		projectId: string,
		model: CreateVarianceOrderRequestModel
	): Observable<VarianceOrderResponseModel> {
		return this.http
			.post<StandardResponseModel<VarianceOrderResponseModel>>(
				this.route + `/${projectId}/variance-orders`,
				model
			)
			.pipe(map((response) => response.result));
	}

	getVarianceOrderById(projectId: string, id: string): Observable<VarianceOrderResponseModel> {
		return this.http
			.get<StandardResponseModel<VarianceOrderResponseModel>>(
				this.route + `/${projectId}/variance-orders/` + id
			)
			.pipe(map((response) => response.result));
	}

	getAllVarianceOrders(
		projectId: string,
		model: GetVarianceOrdersRequestModel
	): Observable<ListingModel<VarianceOrderListingResponseModel>> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ListingModel<VarianceOrderListingResponseModel>>>(
				this.route + `/${projectId}/variance-orders`,
				{
					params,
				}
			)
			.pipe(map((response) => response.result));
	}

	updateVarianceOrder(
		projectId: string,
		id: string,
		model: UpdateVarianceOrderRequestModel
	): Observable<VarianceOrderResponseModel> {
		return this.http
			.put<StandardResponseModel<VarianceOrderResponseModel>>(
				this.route + `/${projectId}/variance-orders/` + id,
				model
			)
			.pipe(map((response) => response.result));
	}

	deleteVarianceOrder(projectId: string, id: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(this.route + `/${projectId}/variance-orders/` + id)
			.pipe(map((response) => response.result));
	}

	submitVarianceOrder(projectId: string, id: string): Observable<VarianceOrderResponseModel> {
		return this.http
			.post<StandardResponseModel<VarianceOrderResponseModel>>(
				this.route + `/${projectId}/variance-orders/` + id + '/submit',
				{}
			)
			.pipe(map((response) => response.result));
	}

	approveVarianceOrder(projectId: string, id: string): Observable<VarianceOrderResponseModel> {
		return this.http
			.post<StandardResponseModel<VarianceOrderResponseModel>>(
				this.route + `/${projectId}/variance-orders/` + id + '/approve',
				{}
			)
			.pipe(map((response) => response.result));
	}

	rejectVarianceOrder(projectId: string, id: string): Observable<VarianceOrderResponseModel> {
		return this.http
			.post<StandardResponseModel<VarianceOrderResponseModel>>(
				this.route + `/${projectId}/variance-orders/` + id + '/reject',
				{}
			)
			.pipe(map((response) => response.result));
	}

	exportVarianceOrders(projectId: string, model: GetVarianceOrdersRequestModel): Observable<File> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get(`${this.route}/${projectId}/variance-orders/export`, {
				params,
				responseType: 'blob',
			})
			.pipe(map((response) => response as File));
	}

	assignProjectToUser(projectId: string, model: AssignProjectRequestModel): Observable<boolean> {
		return this.http
			.put<StandardResponseModel<boolean>>(`${this.route}/${projectId}/assign`, model)
			.pipe(map((response) => response.result));
	}

	toggleProjectPin(projectId: string): Observable<boolean> {
		return this.http
			.post<StandardResponseModel<boolean>>(`${this.route}/${projectId}/pin`, {})
			.pipe(map((response) => response.result));
	}

	toggleProjectActive(projectId: string): Observable<boolean> {
		return this.http
			.post<StandardResponseModel<boolean>>(`${this.route}/${projectId}/favourite`, {})
			.pipe(map((response) => response.result));
	}

	getProjectAttachmentCommentListing(
		model: ProjectAttachmentCommentListingRequestModel
	): Observable<ListingModel<ProjectAttachmentCommentListingResponseModel>> {
		const params = convertModelToHttpParams(model);
		return this.http
			.get<StandardResponseModel<ListingModel<ProjectAttachmentCommentListingResponseModel>>>(
				this.route + `/attachment-comments/listing`,
				{
					params,
				}
			)
			.pipe(map((response) => response.result));
	}

	addProjectAttachmentComment(model: AddProjectAttachmentCommentRequestModel): Observable<boolean> {
		return this.http
			.post<StandardResponseModel<boolean>>(this.route + `/attachment-comments`, model)
			.pipe(map((response) => response.result));
	}

	getWarrantyFormById(id: string): Observable<WarrantyFormDetailResponseModel> {
		return this.http
			.get<StandardResponseModel<WarrantyFormDetailResponseModel>>(
				this.route + `/warranty-form/` + id
			)
			.pipe(map((response) => response.result));
	}

	createWarrantyForm(model: CreateWarrantyFormRequestModel): Observable<boolean> {
		return this.http
			.post<StandardResponseModel<boolean>>(this.route + `/warranty-form`, model)
			.pipe(map((response) => response.result));
	}

	deleteWarrantyForm(id: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(this.route + `/warranty-form/` + id)
			.pipe(map((response) => response.result));
	}

	getHandoverFormById(id: string): Observable<HandoverFormDetailResponseModel> {
		return this.http
			.get<StandardResponseModel<HandoverFormDetailResponseModel>>(
				this.route + `/handover-form/` + id
			)
			.pipe(map((response) => response.result));
	}

	createHandoverForm(model: CreateHandoverFormRequestModel): Observable<boolean> {
		return this.http
			.post<StandardResponseModel<boolean>>(this.route + `/handover-form`, model)
			.pipe(map((response) => response.result));
	}

	deleteHandoverForm(id: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(this.route + `/handover-form/` + id)
			.pipe(map((response) => response.result));
	}

	getSiteUpdateFormById(id: string): Observable<SiteUpdateFormDetailResponseModel> {
		return this.http
			.get<StandardResponseModel<SiteUpdateFormDetailResponseModel>>(
				this.route + `/site-update-form/` + id
			)
			.pipe(map((response) => response.result));
	}

	createSiteUpdateForm(model: CreateSiteUpdateFormRequestModel): Observable<boolean> {
		const formData = convertModelToFormData(model)
		return this.http
			.post<StandardResponseModel<boolean>>(this.route + `/site-update-form`, formData)
			.pipe(map((response) => response.result));
	}

	deleteSiteUpdateForm(id: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(this.route + `/site-update-form/` + id)
			.pipe(map((response) => response.result));
	}

	getDefectChecklistFormById(
		defectChecklistFormId: string
	): Observable<DefectChecklistFormDetailResponseModel> {
		return this.http
			.get<StandardResponseModel<DefectChecklistFormDetailResponseModel>>(
				this.route + `/defect-checklist-form/` + defectChecklistFormId
			)
			.pipe(map((response) => response.result));
	}

	upsertDefectChecklistForm(model: UpsertDefectChecklistFormRequestModel): Observable<boolean> {
		const formData = convertModelToFormData(model);
		return this.http
			.post<StandardResponseModel<boolean>>(this.route + `/defect-checklist-form`, formData)
			.pipe(map((response) => response.result));
	}

	deleteDefectChecklistForm(id: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(this.route + `/defect-checklist-form/` + id)
			.pipe(map((response) => response.result));
	}
}
