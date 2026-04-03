using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using BuildLah.Commons;

namespace BuildLah.Notification.Services
{
    public interface INotificationService
    {
        /// <summary>
        /// Create notification for users mentioned in project comments
        /// Only notifies mentioned users who are project handlers
        /// </summary>
        Task<ServiceResponse<bool>> CreateCommentMentionNotificationsAsync(
            Guid projectId,
            Guid commentId,
            List<Guid> mentionedUserIds,
            List<Guid> projectHandlerIds,
            Guid commenterId,
            string commenterName,
            string projectName);

        /// <summary>
        /// Create notification for users mentioned in attachment comments
        /// Only notifies mentioned users who are project handlers
        /// </summary>
        Task<ServiceResponse<bool>> CreateAttachmentCommentMentionNotificationsAsync(
            Guid projectId,
            Guid attachmentId,
            Guid commentId,
            List<Guid> mentionedUserIds,
            List<Guid> projectHandlerIds,
            Guid commenterId,
            string commenterName,
            string projectName);

        /// <summary>
        /// Create notification for users assigned to a task
        /// Only notifies assignees who are project handlers
        /// </summary>
        Task<ServiceResponse<bool>> CreateTaskAssignmentNotificationsAsync(
            Guid projectId,
            Guid taskBoardItemId,
            string taskName,
            List<Guid> assigneeIds,
            List<Guid> projectHandlerIds,
            Guid assignerId,
            string assignerName,
            string projectName);

        /// <summary>
        /// Create notification when site photos are uploaded
        /// Notifies all project handlers
        /// </summary>
        Task<ServiceResponse<bool>> CreateSitePhotoUploadNotificationAsync(
            Guid projectId,
            int photoCount,
            List<Guid> projectHandlerIds,
            Guid uploaderId,
            string uploaderName,
            string projectName);

        /// <summary>
        /// Create notification when a user is assigned as project handler
        /// </summary>
        Task<ServiceResponse<bool>> CreateProjectHandlerAssignmentNotificationsAsync(
            Guid projectId,
            List<Guid> newHandlerIds,
            string projectName);
    }
}
