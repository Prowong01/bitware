using System;

namespace BuildLah.Dashboard.Models
{
    /// <summary>
    /// Request to create a notification
    /// </summary>
    public class CreateNotificationRequest
    {
        public Guid UserId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public string NotificationType { get; set; } = string.Empty;
        public Guid? ReferenceId { get; set; }
        public string? ReferenceType { get; set; }
        public Guid? TriggeredByUserId { get; set; }
        public string? TriggeredByUserName { get; set; }
        public string? TriggeredByUserProfilePictureUrl { get; set; }
    }

    /// <summary>
    /// Response model for user notification
    /// </summary>
    public class UserNotificationResponse
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public string NotificationType { get; set; } = string.Empty;
        public Guid? ReferenceId { get; set; }
        public string? ReferenceType { get; set; }
        public Guid? TriggeredByUserId { get; set; }
        public string? TriggeredByUserName { get; set; }
        public string? TriggeredByUserProfilePictureUrl { get; set; }
        public bool IsRead { get; set; }
        public DateTime? ReadAt { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    /// <summary>
    /// Request to get notifications
    /// </summary>
    public class GetNotificationsRequest
    {
        public bool? IsRead { get; set; }
        public int Skip { get; set; } = 0;
        public int Take { get; set; } = 50;
    }
}
