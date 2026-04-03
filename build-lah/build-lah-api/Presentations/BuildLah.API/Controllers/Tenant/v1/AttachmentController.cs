using BuildLah.Api.Controllers;
using BuildLah.Api.Models;
using BuildLah.Attachment.Dtos;
using BuildLah.Attachment.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace BuildLah.API.Controllers.Tenant.v1
{
    [Route("api/v1/tenant/attachments")]
    [Authorize]
    [ApiController]
    public class AttachmentController : BaseApiController
    {
        private readonly ITenantWorkContext _tenantWorkContext;
        private readonly IAttachmentService _attachmentService;

        public AttachmentController(IAttachmentService attachmentService, ITenantWorkContext tenantWorkContext)
        {
            _attachmentService = attachmentService;
            _tenantWorkContext = tenantWorkContext;
        }

        /// <summary>
        /// Upload and create a new attachment
        /// </summary>
        /// <param name="request">Attachment creation details with file upload</param>
        /// <returns>Created attachment information</returns>
        [HttpPost]
        public async Task<IActionResult> CreateAttachment([FromForm] CreateAttachmentRequest request)
        {
            var result = await _attachmentService.CreateAttachmentAsync(request, _tenantWorkContext.GetCurrentTenantId(), _tenantWorkContext.GetCurrentUserId(), _tenantWorkContext.GetCurrentUserFullName());
            return Result(result);
        }

        /// <summary>
        /// Upload multiple attachments at once (bulk upload)
        /// </summary>
        /// <param name="request">Bulk attachment creation details with multiple files</param>
        /// <returns>Bulk upload results with success/failure status for each file</returns>
        [HttpPost("bulk")]
        public async Task<IActionResult> CreateBulkAttachments([FromForm] CreateBulkAttachmentsRequest request)
        {
            var result = await _attachmentService.CreateBulkAttachmentsAsync(request, _tenantWorkContext.GetCurrentTenantId(), _tenantWorkContext.GetCurrentUserId(), _tenantWorkContext.GetCurrentUserFullName());
            return Result(result);
        }

        /// <summary>
        /// Delete an attachment (soft delete)
        /// </summary>
        /// <param name="id">Attachment ID to delete</param>
        /// <returns>Success status</returns>
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAttachment(Guid id)
        {
            var result = await _attachmentService.DeleteAttachmentAsync(id);
            return Result(result);
        }

        /// <summary>
        /// Delete multiple attachments at once (bulk delete)
        /// </summary>
        /// <param name="request">Bulk delete request with list of attachment IDs</param>
        /// <returns>Bulk delete results with success/failure status for each attachment</returns>
        [HttpDelete("bulk")]
        public async Task<IActionResult> BulkDeleteAttachments([FromBody] BulkDeleteAttachmentsRequest request)
        {
            var result = await _attachmentService.BulkDeleteAttachmentsAsync(request);
            return Result(result);
        }

        /// <summary>
        /// Get list of attachments for a specific reference ID and module
        /// </summary>
        /// <param name="request">Filter parameters including reference ID and module</param>
        /// <returns>List of attachments</returns>
        [HttpGet]
        public async Task<IActionResult> GetAttachmentList([FromQuery] GetAttachmentListRequest request)
        {
            var result = await _attachmentService.GetAttachmentListAsync(request);
            return Result(result);
        }

        /// <summary>
        /// Get attachment by ID
        /// </summary>
        /// <param name="id">Attachment ID</param>
        /// <returns>Attachment details</returns>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetAttachmentById(Guid id)
        {
            var result = await _attachmentService.GetAttachmentByIdAsync(id);
            return Result(result);
        }

        /// <summary>
        /// Move attachment to a different folder
        /// </summary>
        /// <param name="id">Attachment ID to move</param>
        /// <param name="newFolderId">New folder ID (null = move to root)</param>
        /// <returns>Updated attachment information</returns>
        [HttpPost("{id}/move")]
        public async Task<IActionResult> MoveAttachment(Guid id, [FromQuery] Guid? newFolderId)
        {
            var result = await _attachmentService.MoveAttachmentAsync(id, newFolderId);
            return Result(result);
        }

        /// <summary>
        /// Bulk move attachments to a folder
        /// </summary>
        /// <param name="request">Bulk move request with list of attachment IDs and target folder</param>
        /// <returns>Bulk move results with success/failure status for each attachment</returns>
        [HttpPost("bulk/move")]
        public async Task<IActionResult> BulkMoveAttachments([FromBody] BulkMoveAttachmentsRequest request)
        {
            var result = await _attachmentService.BulkMoveAttachmentsAsync(request);
            return Result(result);
        }

        /// <summary>
        /// Toggle pin status of an attachment
        /// </summary>
        /// <param name="id">Attachment ID</param>
        /// <returns>Updated attachment information</returns>
        [HttpPost("{id}/pin")]
        public async Task<IActionResult> ToggleAttachmentPin(Guid id)
        {
            var result = await _attachmentService.ToggleAttachmentPinAsync(id);
            return Result(result);
        }

        /// <summary>
        /// Rename attachment
        /// </summary>
        /// <param name="id">Attachment ID to rename</param>
        /// <param name="newDisplayName">New display name</param>
        /// <returns>Success status</returns>
        [HttpPut("{id}")]
        public async Task<IActionResult> RenameAttachment([FromRoute] Guid id, [FromBody] RenameAttachmentRequest dto)
        {
            var result = await _attachmentService.RenameAttachmentAsync(id, dto.newDisplayName);
            return Result(result);
        }
    }
}