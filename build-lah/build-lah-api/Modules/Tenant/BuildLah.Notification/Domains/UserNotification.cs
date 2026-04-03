using BuildLah.Data.Core;
using System;

namespace BuildLah.Notification.Domains
{
    /// <summary>
    /// User notification entity
    /// </summary>
    public class UserNotification : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        /// <summary>
        /// User ID who receives this notification
        /// </summary>
        public Guid UserId { get; set; }

        /// <summary>
        /// Notification title/summary
        /// </summary>
        public string Title { get; set; } = string.Empty;

        /// <summary>
        /// Notification message/content
        /// </summary>
        public string Message { get; set; } = string.Empty;

        /// <summary>
        /// Type of notification (e.g., "SitePhoto", "Comment", "TaskAssigned", etc.)
        /// </summary>
        public string NotificationType { get; set; } = string.Empty;

        /// <summary>
        /// Reference ID (e.g., ProjectId, TaskId, etc.) - optional
        /// </summary>
        public Guid? ReferenceId { get; set; }

        /// <summary>
        /// Reference type (e.g., "Project", "Task", "Payment", etc.) - optional
        /// </summary>
        public string? ReferenceType { get; set; }

        /// <summary>
        /// User ID who triggered this notification (e.g., who added the photo or comment)
        /// </summary>
        public Guid? TriggeredByUserId { get; set; }

        /// <summary>
        /// Full name of the user who triggered the notification
        /// </summary>
        public string? TriggeredByUserName { get; set; }

        /// <summary>
        /// Profile picture URL of the user who triggered the notification
        /// </summary>
        public string? TriggeredByUserProfilePictureUrl { get; set; }

        /// <summary>
        /// Whether the notification has been read
        /// </summary>
        public bool IsRead { get; set; }

        /// <summary>
        /// Date and time when the notification was read
        /// </summary>
        public DateTime? ReadAt { get; set; }

        /// <summary>
        /// Date and time when the notification was created
        /// </summary>
        public DateTime CreatedAt { get; set; }

        /// <summary>
        /// Date and time when the notification was last modified
        /// </summary>
        public DateTime? ModifiedAt { get; set; }

        /// <summary>
        /// Soft delete flag
        /// </summary>
        public bool IsDeleted { get; set; }

        /// <summary>
        /// Date and time when the notification was deleted
        /// </summary>
        public DateTime? DeletedAt { get; set; }
    }
}
