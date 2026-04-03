using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using BuildLah.Commons;
using BuildLah.Data.Core;
using BuildLah.Library.Core;
using BuildLah.Project.Dtos;
using BuildLah.Project.Models;
using BuildLah.Tenant.Models;

namespace BuildLah.Project.Services
{
    public interface IProjectService
    {
        #region Quotation
        Task<ServiceResponse<PagedList<QuotationListingResponse>>> GetQuotationListingAsync(QuotationListingRequest request);
        Task<ServiceResponse<byte[]>> ExportQuotationsAsync(QuotationListingRequest model);
        Task<ServiceResponse<AddQuotationResponseModel>> AddQuotationAsync(Guid userId, AddQuotationRequestModel request);
        Task<ServiceResponse<bool>> SaveAsTemplateAsync(Guid userId, AddQuotationTemplateModel request);
        Task<ServiceResponse<QuotationDetailResponse>> GetQuotationByIdAsync(Guid quotationId);
        Task<ServiceResponse<QuotationDetailResponse>> GetTemplateByIdAsync(Guid templateId);
        Task<ServiceResponse<List<TemplateListingResponse>>> GetAllTemplatesAsync();
        Task<ServiceResponse<bool>> SubmitQuotationAsync(Guid userId, Guid quotationId);
        Task<ServiceResponse<bool>> DeleteTemplateAsync(Guid userId, Guid templateId);
        Task<ServiceResponse<AddQuotationResponseModel>> EditDraftQuotationAsync(Guid userId, Guid quotationId, AddQuotationRequestModel request);
        #endregion

        // Variance Order methods
        Task<ServiceResponse<VarianceOrderResponse>> CreateVarianceOrderAsync(CreateVarianceOrderRequest request, Guid currentUserId);
        Task<ServiceResponse<VarianceOrderResponse>> GetVarianceOrderByIdAsync(Guid id);
        Task<ServiceResponse<PagedList<VarianceOrderListingResponse>>> GetAllVarianceOrdersAsync(Guid projectId, GetVarianceOrdersRequest request);
        Task<ServiceResponse<VarianceOrderResponse>> UpdateVarianceOrderAsync(Guid id, UpdateVarianceOrderRequest request);
        Task<ServiceResponse<bool>> DeleteVarianceOrderAsync(Guid id);
        Task<ServiceResponse<VarianceOrderResponse>> SubmitVarianceOrderAsync(Guid id);
        Task<ServiceResponse<VarianceOrderResponse>> ApproveVarianceOrderAsync(Guid id);
        Task<ServiceResponse<VarianceOrderResponse>> RejectVarianceOrderAsync(Guid id, RejectVarianceOrderRequest request);
        Task<ServiceResponse<VarianceOrderResponse>> VoidVarianceOrderAsync(Guid id, VoidVarianceOrderRequest request, Guid currentUserId);
        Task<ServiceResponse<byte[]>> ExportVarianceOrdersAsync(Guid projectId, GetVarianceOrdersRequest request);

        // Payment Stage Status methods
        Task UpdatePaymentStageStatusAsync(Guid projectPaymentTermStageId);

        // Profit Margin & Cost Estimate methods
        /// <summary>
        /// Get profit margin detail with category breakdown for a project
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <returns>Profit margin detail with per-category breakdown</returns>
        Task<ServiceResponse<ProfitMarginDetailResponse>> GetProfitMarginDetailAsync(Guid projectId);

        /// <summary>
        /// Update or create cost estimate for a project category
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="categoryId">Category ID</param>
        /// <param name="request">Cost estimate request</param>
        /// <returns>Success status</returns>
        Task<ServiceResponse<bool>> UpdateCategoryCostEstimateAsync(Guid projectId, Guid categoryId, UpdateCostEstimateRequest request);

        #region Project
        Task<ServiceResponse<Guid>> ConfirmProjectAsync(Guid userId, Guid quotationId);
        Task<ServiceResponse<PagedList<ProjectListingResponse>>> GetProjectListingAsync(Guid userId, ProjectListingRequest request);
        Task<ServiceResponse<List<ProjectListingResponse>>> GetAllProjectsAsync(Guid userId, GetAllProjectsRequest request);
        Task<ServiceResponse<ProjectDetailResponse>> GetProjectByIdAsync(Guid currentUserId, Guid projectId);
        Task<ServiceResponse<PagedList<ProjectActivityLogResponse>>> GetProjectActivityLogAsync(ProjectActivityLogRequest request);
        Task<ServiceResponse<bool>> UpdateProjectHandlersAsync(Guid userId, UpdateProjectHandlersRequest request);
        Task<ServiceResponse<List<ProjectHandlerResponse>>> GetProjectHandlersAsync(Guid projectId);

        /// <summary>
        /// Toggle pin status of a project for a specific user
        /// </summary>
        Task<ServiceResponse<ProjectListingResponse>> ToggleProjectPinAsync(Guid userId, Guid projectId);

        /// <summary>
        /// Toggle favourite status of a project for a specific user
        /// </summary>
        Task<ServiceResponse<ProjectListingResponse>> ToggleProjectFavouriteAsync(Guid userId, Guid projectId);

        Task<ServiceResponse<PagedList<ProjectTimelineResponse>>> GetProjectTimelineListingAsync(TimelineListingRequest request);
        Task<ServiceResponse<byte[]>> ExportProjectTimelinesAsync(TimelineListingRequest request);
        Task<ServiceResponse<bool>> AddProjectTimelineAsync(Guid userId, AddProjectTimelineModel request);
        Task<ServiceResponse<bool>> EditProjectTimelineAsync(Guid userId, Guid timelineId, AddProjectTimelineModel request);
        Task<ServiceResponse<bool>> DeleteProjectTimelineAsync(Guid userId, Guid timelineId);

        Task<ServiceResponse<PagedList<ProjectPaymentTimelineResponse>>> GetProjectPaymentTimelineListingAsync(ProjectPaymentTimelineListingRequest request);
        Task<ServiceResponse<bool>> EditProjectPaymentTimelineAsync(Guid userId, Guid paymentTimelineId, AddProjectPaymentTimelineModel request);
        Task<ServiceResponse<ProjectAttachmentDetailResponse>> GetProjectAttachmentByIdAsync(Guid attachmentId);
        Task<ServiceResponse<PagedList<ProjectAttachmentListingResponse>>> GetProjectAttachmentListingAsync(ProjectAttachmentListingRequest request);
        Task<ServiceResponse<byte[]>> BulkDownloadAttachmentsAsync(BulkDownloadAttachmentsRequest request);
        Task<ServiceResponse<List<ProjectAttachmentDetailResponse>>> UploadProjectAttachmentsAsync(Guid userId, string tenantId, UploadProjectAttachmentRequest request, string userFullName);
        Task<ServiceResponse<bool>> DeleteProjectAttachmentAsync(Guid userId, Guid attachmentId);
        #endregion

        #region Project Construction Progress
        Task<ServiceResponse<PagedList<ProjectConstructionProgressListingResponse>>> GetProjectConstructionProgressListingAsync(ProjectConstructionProgressListingRequest request);
        #endregion

        #region Handover Form
        Task<ServiceResponse<HandoverFormDetailResponse>> GetHandoverFormByIdAsync(Guid handoverFormId);
        Task<ServiceResponse<Guid>> CreateHandoverFormAsync(Guid userId, CreateHandoverFormRequest request);
        Task<ServiceResponse<bool>> DeleteHandoverFormAsync(Guid userId, Guid handoverFormId);
        #endregion

        #region Warranty Form
        Task<ServiceResponse<WarrantyFormDetailResponse>> GetWarrantyFormByIdAsync(Guid warrantyFormId);
        Task<ServiceResponse<Guid>> CreateWarrantyFormAsync(Guid userId, CreateWarrantyFormRequest request);
        Task<ServiceResponse<bool>> DeleteWarrantyFormAsync(Guid userId, Guid warrantyFormId);
        #endregion

        #region Site Update Form
        Task<ServiceResponse<SiteUpdateFormDetailResponse>> GetSiteUpdateFormByIdAsync(Guid siteUpdateFormId);
        Task<ServiceResponse<Guid>> CreateSiteUpdateFormAsync(Guid userId, string tenantId, CreateSiteUpdateFormRequest request, string userFullName);
        Task<ServiceResponse<bool>> DeleteSiteUpdateFormAsync(Guid userId, Guid siteUpdateFormId);
        #endregion

        #region Defect Checklist Form
        Task<ServiceResponse<Guid>> UpsertDefectChecklistFormAsync(Guid userId, string tenantId, UpsertDefectChecklistFormRequest request, string userFullName);
        Task<ServiceResponse<DefectChecklistFormDetailResponse>> GetDefectChecklistFormByIdAsync(Guid defectChecklistFormId);
        Task<ServiceResponse<bool>> DeleteDefectChecklistFormAsync(Guid userId, Guid defectChecklistFormId);
        #endregion

        #region Project Comments
        Task<ServiceResponse<List<ProjectCommentListingResponse>>> GetProjectCommentListingAsync(ProjectCommentListingRequest request);
        Task<ServiceResponse<bool>> AddProjectCommentAsync(Guid userId, AddProjectCommentRequest request);
        #endregion

        #region Project Attachment Comments
        Task<ServiceResponse<PagedList<ProjectAttachmentCommentListingResponse>>> GetProjectAttachmentCommentListingAsync(ProjectAttachmentCommentListingRequest request);
        Task<ServiceResponse<bool>> AddProjectAttachmentCommentAsync(Guid userId, AddProjectAttachmentCommentRequest request);
        #endregion

        #region Project Task Board
        Task<ServiceResponse<bool>> CreateProjectTaskBoardAsync(Guid userId, CreateProjectTaskBoardRequest request);
        Task<ServiceResponse<List<ProjectTaskBoardResponse>>> GetAllProjectTaskBoardsAsync(Guid projectId);
        Task<ServiceResponse<bool>> DeleteProjectTaskBoardAsync(Guid userId, Guid taskBoardId);
        Task<ServiceResponse<bool>> AddProjectTaskBoardItemAsync(Guid userId, CreateProjectTaskBoardItemRequest request);
        Task<ServiceResponse<bool>> UpdateProjectTaskBoardItemAsync(Guid userId, Guid taskBoardItemId, CreateProjectTaskBoardItemRequest request);
        Task<ServiceResponse<bool>> DeleteProjectTaskBoardItemAsync(Guid userId, Guid taskBoardItemId);
        Task<ServiceResponse<bool>> RearrangeProjectTaskBoardItemsAsync(Guid userId, RearrangeProjectTaskBoardItemsRequest request);
        Task<ServiceResponse<bool>> RenameProjectTaskBoardAsync(Guid userId, Guid taskBoardId, string name);
        #endregion
    }
}