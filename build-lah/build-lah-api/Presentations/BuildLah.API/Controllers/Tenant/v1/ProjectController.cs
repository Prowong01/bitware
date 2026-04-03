using BuildLah.Api.Controllers;
using BuildLah.Api.Models;
using BuildLah.Document.Services;
using BuildLah.Project.Dtos;
using BuildLah.Project.Models;
using BuildLah.Project.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace BuildLah.API.Controllers.Tenant.v1
{
    [Route("api/v1/tenant/projects")]
    [Authorize]
    [ApiController]
    public class ProjectController : BaseApiController
    {
        private readonly IProjectService _projectService;
        private readonly IDocumentService _documentService;
        private readonly ITenantWorkContext _workContext;

        public ProjectController(
            IProjectService projectService,
            IDocumentService documentService,
            ITenantWorkContext workContext)
        {
            _projectService = projectService;
            _documentService = documentService;
            _workContext = workContext;
        }

        [Route("quotation")]
        [HttpGet]
        public async Task<IActionResult> GetQuotation([FromQuery] QuotationListingRequest model)
        {
            var response = await _projectService.GetQuotationListingAsync(model);
            return Result(response);
        }

        [Route("quotation/export")]
        [HttpPost]
        public async Task<IActionResult> ExportQuotations([FromBody] QuotationListingRequest model)
        {
            var response = await _projectService.ExportQuotationsAsync(model);
            if (response.Result == Commons.Result.Succeeded)
            {
                return File(response.Data, "application/octet-stream", "projects_export.xlsx");
            }
            return Result(response);
        }

        [Route("quotation")]
        [HttpPost]
        public async Task<IActionResult> AddQuotation([FromBody] AddQuotationRequestModel model)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.AddQuotationAsync(userId, model);
            return Result(response);
        }

        [Route("quotation/{quotationId}")]
        [HttpGet]
        public async Task<IActionResult> GetQuotationById([FromRoute] Guid quotationId)
        {
            var response = await _projectService.GetQuotationByIdAsync(quotationId);
            return Result(response);
        }

        [Route("quotation/{quotationId}/submit")]
        [HttpPut]
        public async Task<IActionResult> SubmitQuotation([FromRoute] Guid quotationId)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.SubmitQuotationAsync(userId, quotationId);
            return Result(response);
        }

        [Route("quotation/{quotationId}")]
        [HttpPut]
        public async Task<IActionResult> EditDraftQuotation([FromRoute] Guid quotationId, [FromBody] AddQuotationRequestModel model)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.EditDraftQuotationAsync(userId, quotationId, model);
            return Result(response);
        }

        [Route("quotation/templates")]
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> SaveAsTemplate([FromBody] AddQuotationTemplateModel model)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.SaveAsTemplateAsync(userId, model);
            return Result(response);
        }

        [Route("quotation/templates/{templateId}")]
        [HttpGet]
        public async Task<IActionResult> GetTemplateById([FromRoute] Guid templateId)
        {
            var response = await _projectService.GetTemplateByIdAsync(templateId);
            return Result(response);
        }

        [Route("quotation/templates")]
        [HttpGet]
        public async Task<IActionResult> GetAllTemplates()
        {
            var response = await _projectService.GetAllTemplatesAsync();
            return Result(response);
        }

        [Route("quotation/templates/{templateId}")]
        [HttpDelete]
        public async Task<IActionResult> DeleteTemplate([FromRoute] Guid templateId)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.DeleteTemplateAsync(userId, templateId);
            return Result(response);
        }

        [Route("confirm/{quotationId}")]
        [HttpPost]
        public async Task<IActionResult> ConfirmProject([FromRoute] Guid quotationId)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.ConfirmProjectAsync(userId, quotationId);
            return Result(response);
        }

        [Route("listing")]
        [HttpGet]
        public async Task<IActionResult> GetProjectListing([FromQuery] ProjectListingRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.GetProjectListingAsync(userId, request);
            return Result(response);
        }

        [Route("all")]
        [HttpGet]
        public async Task<IActionResult> GetAllProjects([FromQuery] GetAllProjectsRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.GetAllProjectsAsync(userId, request);
            return Result(response);
        }

        [Route("{projectId}")]
        [HttpGet]
        public async Task<IActionResult> GetProjectById([FromRoute] Guid projectId)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.GetProjectByIdAsync(userId, projectId);
            return Result(response);
        }

        /// <summary>
        /// Toggle pin status of a project
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <returns>Updated project information</returns>
        [Route("{projectId}/pin")]
        [HttpPost]
        public async Task<IActionResult> ToggleProjectPin([FromRoute] Guid projectId)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.ToggleProjectPinAsync(userId, projectId);
            return Result(response);
        }

        /// <summary>
        /// Toggle favourite status of a project
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <returns>Updated project information</returns>
        [Route("{projectId}/favourite")]
        [HttpPost]
        public async Task<IActionResult> ToggleProjectFavourite([FromRoute] Guid projectId)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.ToggleProjectFavouriteAsync(userId, projectId);
            return Result(response);
        }

        [Route("{projectId}/handlers")]
        [HttpGet]
        public async Task<IActionResult> GetProjectHandlers([FromRoute] Guid projectId)
        {
            var response = await _projectService.GetProjectHandlersAsync(projectId);
            return Result(response);
        }

        [Route("{projectId}/handlers")]
        [HttpPut]
        public async Task<IActionResult> UpdateProjectHandlers([FromRoute] Guid projectId, [FromBody] UpdateProjectHandlersRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            // Ensure the projectId in the route matches the one in the request body
            request.ProjectId = projectId;
            var response = await _projectService.UpdateProjectHandlersAsync(userId, request);
            return Result(response);
        }

        [Route("activity-log/listing")]
        [HttpGet]
        public async Task<IActionResult> GetProjectActivityLog([FromQuery] ProjectActivityLogRequest request)
        {
            var response = await _projectService.GetProjectActivityLogAsync(request);
            return Result(response);
        }

        [Route("comments/listing")]
        [HttpGet]
        public async Task<IActionResult> GetProjectCommentListing([FromQuery] ProjectCommentListingRequest request)
        {
            var response = await _projectService.GetProjectCommentListingAsync(request);
            return Result(response);
        }

        [Route("comments")]
        [HttpPost]
        public async Task<IActionResult> AddProjectComment([FromBody] AddProjectCommentRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.AddProjectCommentAsync(userId, request);
            return Result(response);
        }

        [Route("task-board")]
        [HttpPost]
        public async Task<IActionResult> CreateProjectTaskBoard([FromBody] CreateProjectTaskBoardRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.CreateProjectTaskBoardAsync(userId, request);
            return Result(response);
        }

        [Route("{projectId}/task-boards")]
        [HttpGet]
        public async Task<IActionResult> GetAllProjectTaskBoards([FromRoute] Guid projectId)
        {
            var response = await _projectService.GetAllProjectTaskBoardsAsync(projectId);
            return Result(response);
        }

        [Route("task-board/{taskBoardId}")]
        [HttpDelete]
        public async Task<IActionResult> DeleteProjectTaskBoard([FromRoute] Guid taskBoardId)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.DeleteProjectTaskBoardAsync(userId, taskBoardId);
            return Result(response);
        }

        [Route("task-board-item")]
        [HttpPost]
        public async Task<IActionResult> AddProjectTaskBoardItem([FromBody] CreateProjectTaskBoardItemRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.AddProjectTaskBoardItemAsync(userId, request);
            return Result(response);
        }

        [Route("task-board-item/{taskBoardItemId}")]
        [HttpPut]
        public async Task<IActionResult> UpdateProjectTaskBoardItem([FromRoute] Guid taskBoardItemId, [FromBody] CreateProjectTaskBoardItemRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.UpdateProjectTaskBoardItemAsync(userId, taskBoardItemId, request);
            return Result(response);
        }

        [Route("task-board-item/{taskBoardItemId}")]
        [HttpDelete]
        public async Task<IActionResult> DeleteProjectTaskBoardItem([FromRoute] Guid taskBoardItemId)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.DeleteProjectTaskBoardItemAsync(userId, taskBoardItemId);
            return Result(response);
        }

        [Route("task-board/{taskBoardId}/items/rearrange")]
        [HttpPut]
        public async Task<IActionResult> RearrangeProjectTaskBoardItems([FromRoute] Guid taskBoardId, [FromBody] RearrangeProjectTaskBoardItemsRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            // Ensure the taskBoardId in the route matches the one in the request body
            request.TaskBoardId = taskBoardId;
            var response = await _projectService.RearrangeProjectTaskBoardItemsAsync(userId, request);
            return Result(response);
        }

        /// <summary>
        /// Rename a project task board
        /// </summary>
        /// <param name="taskBoardId">Task board ID</param>
        /// <param name="request">New name payload</param>
        [Route("task-board/{taskBoardId}/rename")]
        [HttpPut]
        public async Task<IActionResult> RenameProjectTaskBoard([FromRoute] Guid taskBoardId, [FromBody] BuildLah.Project.Models.RenameProjectTaskBoardRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var result = await _projectService.RenameProjectTaskBoardAsync(userId, taskBoardId, request.Name);
            return Result(result);
        }

        [Route("timeline/listing")]
        [HttpGet]
        public async Task<IActionResult> GetProjectTimelineListing([FromQuery] TimelineListingRequest request)
        {
            var response = await _projectService.GetProjectTimelineListingAsync(request);
            return Result(response);
        }

        [Route("timeline/export")]
        [HttpPost]
        public async Task<IActionResult> ExportProjectTimelines([FromBody] TimelineListingRequest request)
        {
            var response = await _projectService.ExportProjectTimelinesAsync(request);
            if (response.Result == Commons.Result.Succeeded)
            {
                return File(response.Data, "application/octet-stream", "project_timelines_export.xlsx");
            }
            return Result(response);
        }

        [Route("timeline")]
        [HttpPost]
        public async Task<IActionResult> AddProjectTimeline([FromBody] AddProjectTimelineModel model)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.AddProjectTimelineAsync(userId, model);
            return Result(response);
        }

        [Route("timeline/{timelineId}")]
        [HttpPut]
        public async Task<IActionResult> EditProjectTimeline([FromRoute] Guid timelineId, [FromBody] AddProjectTimelineModel model)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.EditProjectTimelineAsync(userId, timelineId, model);
            return Result(response);
        }

        [Route("timeline/{timelineId}")]
        [HttpDelete]
        public async Task<IActionResult> DeleteProjectTimeline([FromRoute] Guid timelineId)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.DeleteProjectTimelineAsync(userId, timelineId);
            return Result(response);
        }

        [Route("payment-timeline/listing")]
        [HttpGet]
        public async Task<IActionResult> GetProjectPaymentTimelineListing([FromQuery] ProjectPaymentTimelineListingRequest request)
        {
            var response = await _projectService.GetProjectPaymentTimelineListingAsync(request);
            return Result(response);
        }

        [Route("payment-timeline/{paymentTimelineId}")]
        [HttpPut]
        public async Task<IActionResult> EditProjectPaymentTimeline([FromRoute] Guid paymentTimelineId, [FromBody] AddProjectPaymentTimelineModel model)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.EditProjectPaymentTimelineAsync(userId, paymentTimelineId, model);
            return Result(response);
        }

        [Route("attachment/{attachmentId}")]
        [HttpGet]
        public async Task<IActionResult> GetProjectAttachmentById([FromRoute] Guid attachmentId)
        {
            var response = await _projectService.GetProjectAttachmentByIdAsync(attachmentId);
            return Result(response);
        }

        [Route("attachment/listing")]
        [HttpGet]
        public async Task<IActionResult> GetProjectAttachmentListing([FromQuery] ProjectAttachmentListingRequest request)
        {
            var response = await _projectService.GetProjectAttachmentListingAsync(request);
            return Result(response);
        }

        [Route("attachment/bulk-download")]
        [HttpPost]
        public async Task<IActionResult> BulkDownloadAttachments([FromBody] BulkDownloadAttachmentsRequest request)
        {
            var response = await _projectService.BulkDownloadAttachmentsAsync(request);
            if (response.Result == Commons.Result.Succeeded)
            {
                return File(response.Data, "application/zip", "project_attachments.zip");
            }
            return Result(response);
        }

        [Route("attachment/upload")]
        [HttpPost]
        public async Task<IActionResult> UploadProjectAttachments([FromForm] UploadProjectAttachmentRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var userFullName = _workContext.GetCurrentUserFullName();
            var tenantId = _workContext.GetCurrentTenantId();
            var response = await _projectService.UploadProjectAttachmentsAsync(userId, tenantId, request, userFullName);
            return Result(response);
        }

        [Route("attachment/{attachmentId}")]
        [HttpDelete]
        public async Task<IActionResult> DeleteProjectAttachment([FromRoute] Guid attachmentId)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.DeleteProjectAttachmentAsync(userId, attachmentId);
            return Result(response);
        }

        [Route("attachment-comments/listing")]
        [HttpGet]
        public async Task<IActionResult> GetProjectAttachmentCommentListing([FromQuery] ProjectAttachmentCommentListingRequest request)
        {
            var response = await _projectService.GetProjectAttachmentCommentListingAsync(request);
            return Result(response);
        }

        [Route("attachment-comments")]
        [HttpPost]
        public async Task<IActionResult> AddProjectAttachmentComment([FromBody] AddProjectAttachmentCommentRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _projectService.AddProjectAttachmentCommentAsync(userId, request);
            return Result(response);
        }

        [Route("construction-progress/listing")]
        [HttpGet]
        public async Task<IActionResult> GetProjectConstructionProgressListing([FromQuery] ProjectConstructionProgressListingRequest request)
        {
            var response = await _projectService.GetProjectConstructionProgressListingAsync(request);
            return Result(response);
        }

        #region Variance Orders

        /// <summary>
        /// Create a new variance order for a project
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="request">Variance order creation details</param>
        [HttpPost("{projectId}/variance-orders")]
        public async Task<IActionResult> CreateVarianceOrder(Guid projectId, [FromBody] CreateVarianceOrderRequest request)
        {
            var currentUserId = Guid.Parse(_workContext.GetCurrentUserId());
            var result = await _projectService.CreateVarianceOrderAsync(request, currentUserId);
            return Result(result);
        }

        /// <summary>
        /// Get variance order by ID
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="varianceOrderId">Variance order ID</param>
        [HttpGet("{projectId}/variance-orders/{varianceOrderId}")]
        public async Task<IActionResult> GetVarianceOrderById(Guid projectId, Guid varianceOrderId)
        {
            var result = await _projectService.GetVarianceOrderByIdAsync(varianceOrderId);
            return Result(result);
        }

        /// <summary>
        /// Get all variance orders with optional filtering
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="request">Filter and pagination parameters</param>
        [HttpGet("{projectId}/variance-orders")]
        public async Task<IActionResult> GetAllVarianceOrders(Guid projectId, [FromQuery] GetVarianceOrdersRequest request)
        {
            var result = await _projectService.GetAllVarianceOrdersAsync(projectId, request);
            return Result(result);
        }

        /// <summary>
        /// Update a draft variance order
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="varianceOrderId">Variance order ID</param>
        /// <param name="request">Updated variance order details</param>
        [HttpPut("{projectId}/variance-orders/{varianceOrderId}")]
        public async Task<IActionResult> UpdateVarianceOrder(Guid projectId, Guid varianceOrderId, [FromBody] UpdateVarianceOrderRequest request)
        {
            var result = await _projectService.UpdateVarianceOrderAsync(varianceOrderId, request);
            return Result(result);
        }

        /// <summary>
        /// Delete a draft or rejected variance order
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="varianceOrderId">Variance order ID</param>
        [HttpDelete("{projectId}/variance-orders/{varianceOrderId}")]
        public async Task<IActionResult> DeleteVarianceOrder(Guid projectId, Guid varianceOrderId)
        {
            var result = await _projectService.DeleteVarianceOrderAsync(varianceOrderId);
            return Result(result);
        }

        /// <summary>
        /// Submit variance order for approval
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="varianceOrderId">Variance order ID</param>
        [HttpPost("{projectId}/variance-orders/{varianceOrderId}/submit")]
        public async Task<IActionResult> SubmitVarianceOrder(Guid projectId, Guid varianceOrderId)
        {
            var result = await _projectService.SubmitVarianceOrderAsync(varianceOrderId);
            return Result(result);
        }

        /// <summary>
        /// Approve a submitted variance order (adds to project amount)
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="varianceOrderId">Variance order ID</param>
        [HttpPost("{projectId}/variance-orders/{varianceOrderId}/approve")]
        public async Task<IActionResult> ApproveVarianceOrder(Guid projectId, Guid varianceOrderId)
        {
            var result = await _projectService.ApproveVarianceOrderAsync(varianceOrderId);
            return Result(result);
        }

        /// <summary>
        /// Reject a submitted variance order
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="varianceOrderId">Variance order ID</param>
        /// <param name="request">Rejection details</param>
        [HttpPost("{projectId}/variance-orders/{varianceOrderId}/reject")]
        public async Task<IActionResult> RejectVarianceOrder(Guid projectId, Guid varianceOrderId, [FromBody] RejectVarianceOrderRequest request)
        {
            var result = await _projectService.RejectVarianceOrderAsync(varianceOrderId, request);
            return Result(result);
        }

        /// <summary>
        /// Void an approved variance order
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="varianceOrderId">Variance order ID</param>
        /// <param name="request">Void details</param>
        [HttpPost("{projectId}/variance-orders/{varianceOrderId}/void")]
        public async Task<IActionResult> VoidVarianceOrder(Guid projectId, Guid varianceOrderId, [FromBody] VoidVarianceOrderRequest request)
        {
            var currentUserId = Guid.Parse(_workContext.GetCurrentUserId());
            var result = await _projectService.VoidVarianceOrderAsync(varianceOrderId, request, currentUserId);
            return Result(result);
        }

        /// <summary>
        /// Export variance orders to Excel
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="request">Filter parameters</param>
        [HttpGet("{projectId}/variance-orders/export")]
        public async Task<IActionResult> ExportVarianceOrders(Guid projectId, [FromQuery] GetVarianceOrdersRequest request)
        {
            var result = await _projectService.ExportVarianceOrdersAsync(projectId, request);

            if (result.Result == BuildLah.Commons.Result.Failed)
            {
                return Result(result);
            }

            return File(result.Data, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"VarianceOrders_{DateTime.UtcNow:yyyyMMdd_HHmmss}.xlsx");
        }

        #endregion

        #region Handover Form

        /// <summary>
        /// Get handover form details
        /// </summary>
        /// <param name="handoverFormId">Handover form ID</param>
        [HttpGet("handover-form/{handoverFormId}")]
        public async Task<IActionResult> GetHandoverFormById([FromRoute] Guid handoverFormId)
        {
            var result = await _projectService.GetHandoverFormByIdAsync(handoverFormId);
            return Result(result);
        }

        /// <summary>
        /// Create a new handover form for a project
        /// </summary>
        /// <param name="request">Handover form creation details</param>
        [HttpPost("handover-form")]
        public async Task<IActionResult> CreateHandoverForm([FromBody] CreateHandoverFormRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var result = await _projectService.CreateHandoverFormAsync(userId, request);
            if (result.Result == Commons.Result.Succeeded)
            {
                var pdfResult = await _documentService.GenerateHandoverFormPdfAsync(
                    result.Data,
                    _workContext.GetCurrentTenantId(),
                    _workContext.GetCurrentUserId(),
                    _workContext.GetCurrentUserFullName());
                if (pdfResult.Result != Commons.Result.Succeeded)
                {
                    return Result(pdfResult);
                }
            }
            return Result(result);
        }

        /// <summary>
        /// Delete a handover form
        /// </summary>
        /// <param name="handoverFormId">Handover form ID</param>
        [HttpDelete("handover-form/{handoverFormId}")]
        public async Task<IActionResult> DeleteHandoverForm([FromRoute] Guid handoverFormId)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var result = await _projectService.DeleteHandoverFormAsync(userId, handoverFormId);
            return Result(result);
        }

        #endregion

        #region Warranty Form

        /// <summary>
        /// Get warranty form details
        /// </summary>
        /// <param name="warrantyFormId">Warranty form ID</param>
        [HttpGet("warranty-form/{warrantyFormId}")]
        public async Task<IActionResult> GetWarrantyFormById([FromRoute] Guid warrantyFormId)
        {
            var result = await _projectService.GetWarrantyFormByIdAsync(warrantyFormId);
            return Result(result);
        }

        /// <summary>
        /// Create a new warranty form for a project
        /// </summary>
        /// <param name="request">Warranty form creation details</param>
        [HttpPost("warranty-form")]
        public async Task<IActionResult> CreateWarrantyForm([FromBody] CreateWarrantyFormRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var result = await _projectService.CreateWarrantyFormAsync(userId, request);
            if (result.Result == Commons.Result.Succeeded)
            {
                var pdfResult = await _documentService.GenerateWarrantyFormPdfAsync(
                    result.Data,
                    _workContext.GetCurrentTenantId(),
                    _workContext.GetCurrentUserId(),
                    _workContext.GetCurrentUserFullName());
                if (pdfResult.Result != Commons.Result.Succeeded)
                {
                    return Result(pdfResult);
                }
            }
            return Result(result);
        }

        /// <summary>
        /// Delete a warranty form
        /// </summary>
        /// <param name="warrantyFormId">Warranty form ID</param>
        [HttpDelete("warranty-form/{warrantyFormId}")]
        public async Task<IActionResult> DeleteWarrantyForm([FromRoute] Guid warrantyFormId)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var result = await _projectService.DeleteWarrantyFormAsync(userId, warrantyFormId);
            return Result(result);
        }

        #endregion
        #region Site Update Form

        /// <summary>
        /// Get site update form details
        /// </summary>
        /// <param name="siteUpdateFormId">Site update form ID</param>
        [HttpGet("site-update-form/{siteUpdateFormId}")]
        public async Task<IActionResult> GetSiteUpdateFormById([FromRoute] Guid siteUpdateFormId)
        {
            var result = await _projectService.GetSiteUpdateFormByIdAsync(siteUpdateFormId);
            return Result(result);
        }

        /// <summary>
        /// Create a new site update form for a project
        /// </summary>
        /// <param name="request">Site update form details with updates and files</param>
        [HttpPost("site-update-form")]
        public async Task<IActionResult> CreateSiteUpdateForm([FromForm] CreateSiteUpdateFormRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var userFullName = _workContext.GetCurrentUserFullName();
            var tenantId = _workContext.GetCurrentTenantId();
            var result = await _projectService.CreateSiteUpdateFormAsync(userId, tenantId, request, userFullName);
            if (result.Result == Commons.Result.Succeeded)
            {
                var pdfResult = await _documentService.GenerateSiteUpdateFormPdfAsync(
                    result.Data,
                    tenantId,
                    _workContext.GetCurrentUserId(),
                    userFullName);
                if (pdfResult.Result != Commons.Result.Succeeded)
                {
                    return Result(pdfResult);
                }
            }
            return Result(result);
        }

        /// <summary>
        /// Delete a site update form
        /// </summary>
        /// <param name="siteUpdateFormId">Site update form ID</param>
        [HttpDelete("site-update-form/{siteUpdateFormId}")]
        public async Task<IActionResult> DeleteSiteUpdateForm([FromRoute] Guid siteUpdateFormId)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var result = await _projectService.DeleteSiteUpdateFormAsync(userId, siteUpdateFormId);
            return Result(result);
        }

        #endregion


        #region Defect Checklist Form

        /// <summary>
        /// Get defect checklist form details
        /// </summary>
        /// <param name="defectChecklistFormId">Defect checklist form ID</param>
        [HttpGet("defect-checklist-form/{defectChecklistFormId}")]
        public async Task<IActionResult> GetDefectChecklistFormById([FromRoute] Guid defectChecklistFormId)
        {
            var result = await _projectService.GetDefectChecklistFormByIdAsync(defectChecklistFormId);
            return Result(result);
        }

        /// <summary>
        /// Create or update a defect checklist form for a project (creates if project doesn't have one, updates if it exists)
        /// </summary>
        /// <param name="request">Defect checklist form details</param>
        [HttpPost("defect-checklist-form")]
        public async Task<IActionResult> UpsertDefectChecklistForm([FromForm] UpsertDefectChecklistFormRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var userFullName = _workContext.GetCurrentUserFullName();
            var tenantId = _workContext.GetCurrentTenantId();
            var result = await _projectService.UpsertDefectChecklistFormAsync(userId, tenantId, request, userFullName);
            if (result.Result == Commons.Result.Succeeded)
            {
                var pdfResult = await _documentService.GenerateDefectChecklistFormPdfAsync(
                    result.Data,
                    tenantId,
                    _workContext.GetCurrentUserId(),
                    userFullName);
                if (pdfResult.Result != Commons.Result.Succeeded)
                {
                    return Result(pdfResult);
                }
            }
            return Result(result);
        }

        /// <summary>
        /// Delete a defect checklist form
        /// </summary>
        /// <param name="defectChecklistFormId">Defect checklist form ID</param>
        [HttpDelete("defect-checklist-form/{defectChecklistFormId}")]
        public async Task<IActionResult> DeleteDefectChecklistForm([FromRoute] Guid defectChecklistFormId)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var result = await _projectService.DeleteDefectChecklistFormAsync(userId, defectChecklistFormId);
            return Result(result);
        }

        #endregion
    }
}
