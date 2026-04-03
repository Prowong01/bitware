using BuildLah.Commons;
using BuildLah.Notification.Domains;
using BuildLah.Data.Core;
using Microsoft.Extensions.Logging;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace BuildLah.Notification.Services
{
    public class NotificationService : INotificationService
    {
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IErrorMessages _errorMessage;
        private readonly ILogger<NotificationService> _logger;

        public NotificationService(
            ITenantUnitOfWork tenantUow,
            IErrorMessages errorMessage,
            ILogger<NotificationService> logger)
        {
            _tenantUow = tenantUow;
            _errorMessage = errorMessage;
            _logger = logger;
        }

        public async Task<ServiceResponse<bool>> CreateCommentMentionNotificationsAsync(
            Guid projectId,
            Guid commentId,
            List<Guid> mentionedUserIds,
            List<Guid> projectHandlerIds,
            Guid commenterId,
            string commenterName,
            string projectName)
        {
            var serviceResponse = new ServiceResponse<bool>();

            try
            {
                if (mentionedUserIds == null || !mentionedUserIds.Any())
                {
                    serviceResponse.Data = true;
                    return serviceResponse;
                }

                // Only notify mentioned users who are project handlers and not the commenter
                var eligibleUserIds = mentionedUserIds
                    .Distinct()
                    .Where(userId => projectHandlerIds.Contains(userId) && userId != commenterId)
                    .ToList();

                if (!eligibleUserIds.Any())
                {
                    serviceResponse.Data = true;
                    return serviceResponse;
                }

                // Create notifications for eligible users
                var notifications = eligibleUserIds.Select(userId => new UserNotification
                {
                    UserId = userId,
                    Title = $"{commenterName} mentioned you in a comment",
                    Message = $"on project {projectName}",
                    NotificationType = "CommentMention",
                    ReferenceId = projectId,
                    ReferenceType = "Project",
                    TriggeredByUserId = commenterId,
                    TriggeredByUserName = commenterName,
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                }).ToList();

                await _tenantUow.GetRepository<UserNotification>().InsertAsync(notifications);

                _logger.LogInformation(
                    "Created {NotificationCount} comment mention notifications for project {ProjectId}. Triggered by user {CommenterId}",
                    notifications.Count,
                    projectId,
                    commenterId);

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> CreateAttachmentCommentMentionNotificationsAsync(
            Guid projectId,
            Guid attachmentId,
            Guid commentId,
            List<Guid> mentionedUserIds,
            List<Guid> projectHandlerIds,
            Guid commenterId,
            string commenterName,
            string projectName)
        {
            var serviceResponse = new ServiceResponse<bool>();

            try
            {
                if (mentionedUserIds == null || !mentionedUserIds.Any())
                {
                    serviceResponse.Data = true;
                    return serviceResponse;
                }

                // Only notify mentioned users who are project handlers and not the commenter
                var eligibleUserIds = mentionedUserIds
                    .Distinct()
                    .Where(userId => projectHandlerIds.Contains(userId) && userId != commenterId)
                    .ToList();

                if (!eligibleUserIds.Any())
                {
                    serviceResponse.Data = true;
                    return serviceResponse;
                }

                // Create notifications for eligible users
                var notifications = eligibleUserIds.Select(userId => new UserNotification
                {
                    UserId = userId,
                    Title = $"{commenterName} mentioned you in an attachment comment",
                    Message = $"on project {projectName}",
                    NotificationType = "AttachmentCommentMention",
                    ReferenceId = attachmentId,
                    ReferenceType = "Attachment",
                    TriggeredByUserId = commenterId,
                    TriggeredByUserName = commenterName,
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                }).ToList();

                await _tenantUow.GetRepository<UserNotification>().InsertAsync(notifications);

                _logger.LogInformation(
                    "Created {NotificationCount} attachment comment mention notifications for attachment {AttachmentId} in project {ProjectId}. Triggered by user {CommenterId}",
                    notifications.Count,
                    attachmentId,
                    projectId,
                    commenterId);

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> CreateTaskAssignmentNotificationsAsync(
            Guid projectId,
            Guid taskBoardItemId,
            string taskName,
            List<Guid> assigneeIds,
            List<Guid> projectHandlerIds,
            Guid assignerId,
            string assignerName,
            string projectName)
        {
            var serviceResponse = new ServiceResponse<bool>();

            try
            {
                if (assigneeIds == null || !assigneeIds.Any())
                {
                    serviceResponse.Data = true;
                    return serviceResponse;
                }

                // Only notify assignees who are project handlers and not the assigner
                var eligibleUserIds = assigneeIds
                    .Distinct()
                    .Where(userId => projectHandlerIds.Contains(userId) && userId != assignerId)
                    .ToList();

                if (!eligibleUserIds.Any())
                {
                    serviceResponse.Data = true;
                    return serviceResponse;
                }

                // Create notifications for eligible users
                var notifications = eligibleUserIds.Select(userId => new UserNotification
                {
                    UserId = userId,
                    Title = "You were assigned to a task",
                    Message = $"\"{taskName}\" in project {projectName}",
                    NotificationType = "TaskAssigned",
                    ReferenceId = projectId,
                    ReferenceType = "Project",
                    TriggeredByUserId = assignerId,
                    TriggeredByUserName = assignerName,
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                }).ToList();

                await _tenantUow.GetRepository<UserNotification>().InsertAsync(notifications);

                _logger.LogInformation(
                    "Created {NotificationCount} task assignment notifications for task {TaskBoardItemId} in project {ProjectId}. Triggered by user {AssignerId}",
                    notifications.Count,
                    taskBoardItemId,
                    projectId,
                    assignerId);

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> CreateSitePhotoUploadNotificationAsync(
            Guid projectId,
            int photoCount,
            List<Guid> projectHandlerIds,
            Guid uploaderId,
            string uploaderName,
            string projectName)
        {
            var serviceResponse = new ServiceResponse<bool>();

            try
            {
                // Don't notify the uploader
                var eligibleUserIds = projectHandlerIds.Where(id => id != uploaderId).ToList();

                if (!eligibleUserIds.Any())
                {
                    serviceResponse.Data = true;
                    return serviceResponse;
                }

                var photoText = photoCount == 1 ? "photo" : "photos";

                // Create notifications for all project handlers except uploader
                var notifications = eligibleUserIds.Select(userId => new UserNotification
                {
                    UserId = userId,
                    Title = $"{uploaderName} added {photoCount} site {photoText}",
                    Message = $"to project {projectName}",
                    NotificationType = "SitePhotoAdded",
                    ReferenceId = projectId,
                    ReferenceType = "Project",
                    TriggeredByUserId = uploaderId,
                    TriggeredByUserName = uploaderName,
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                }).ToList();

                await _tenantUow.GetRepository<UserNotification>().InsertAsync(notifications);

                _logger.LogInformation(
                    "Created {NotificationCount} site photo upload notifications for project {ProjectId}. {PhotoCount} photos uploaded by user {UploaderId}",
                    notifications.Count,
                    projectId,
                    photoCount,
                    uploaderId);

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> CreateProjectHandlerAssignmentNotificationsAsync(
            Guid projectId,
            List<Guid> newHandlerIds,
            string projectName)
        {
            var serviceResponse = new ServiceResponse<bool>();

            try
            {
                if (newHandlerIds == null || !newHandlerIds.Any())
                {
                    serviceResponse.Data = true;
                    return serviceResponse;
                }

                // Create notifications for new handlers
                var notifications = newHandlerIds.Distinct().Select(userId => new UserNotification
                {
                    UserId = userId,
                    Title = "You were assigned to a project",
                    Message = projectName,
                    NotificationType = "ProjectHandlerAssigned",
                    ReferenceId = projectId,
                    ReferenceType = "Project",
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                }).ToList();

                await _tenantUow.GetRepository<UserNotification>().InsertAsync(notifications);

                _logger.LogInformation(
                    "Created {NotificationCount} project handler assignment notifications for project {ProjectId}",
                    notifications.Count,
                    projectId);

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }
    }
}
