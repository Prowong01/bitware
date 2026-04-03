using BuildLah.Attachment.Dtos;
using BuildLah.Attachment.Models;
using BuildLah.Commons;

namespace BuildLah.Attachment.Services
{
    public interface IAttachmentService
    {
        Task<ServiceResponse<AttachmentResponse>> CreateAttachmentAsync(CreateAttachmentRequest request, string tenantId, string userId, string userFullName);
        Task<ServiceResponse<BulkAttachmentsResponse>> CreateBulkAttachmentsAsync(CreateBulkAttachmentsRequest request, string tennatId, string userId, string userFullName);
        Task<ServiceResponse<bool>> DeleteAttachmentAsync(Guid id);
        Task<ServiceResponse<BulkDeleteAttachmentsResponse>> BulkDeleteAttachmentsAsync(BulkDeleteAttachmentsRequest request);
        Task<ServiceResponse<List<AttachmentResponse>>> GetAttachmentListAsync(GetAttachmentListRequest request);
        Task<ServiceResponse<AttachmentResponse>> GetAttachmentByIdAsync(Guid id);

        /// <summary>
        /// Move attachment to a different folder
        /// </summary>
        Task<ServiceResponse<AttachmentResponse>> MoveAttachmentAsync(Guid attachmentId, Guid? newFolderId);

        /// <summary>
        /// Bulk move attachments to a folder
        /// </summary>
        Task<ServiceResponse<BulkMoveAttachmentsResponse>> BulkMoveAttachmentsAsync(BulkMoveAttachmentsRequest request);

        /// <summary>
        /// Toggle pin status of an attachment
        /// </summary>
        Task<ServiceResponse<AttachmentResponse>> ToggleAttachmentPinAsync(Guid attachmentId);

        Task<ServiceResponse<bool>> RenameAttachmentAsync(Guid attachmentId, string newDisplayName);
    }
}