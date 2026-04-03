using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using BuildLah.Commons;
using BuildLah.Dashboard.Models;

namespace BuildLah.Dashboard.Services
{
    public interface IDashboardService
    {
        #region Personal Tasks
        /// <summary>
        /// Get all personal tasks for a user
        /// </summary>
        Task<ServiceResponse<List<PersonalTaskResponse>>> GetPersonalTasksAsync(Guid userId, GetPersonalTasksRequest request);

        /// <summary>
        /// Create a new personal task
        /// </summary>
        Task<ServiceResponse<PersonalTaskResponse>> CreatePersonalTaskAsync(Guid userId, CreatePersonalTaskRequest request);

        /// <summary>
        /// Update a personal task
        /// </summary>
        Task<ServiceResponse<PersonalTaskResponse>> UpdatePersonalTaskAsync(Guid userId, Guid taskId, CreatePersonalTaskRequest request);

        /// <summary>
        /// Delete a personal task
        /// </summary>
        Task<ServiceResponse<bool>> DeletePersonalTaskAsync(Guid userId, Guid taskId);
        #endregion

        #region Personal Notes
        /// <summary>
        /// Get all personal notes for a user
        /// </summary>
        Task<ServiceResponse<List<PersonalNoteResponse>>> GetPersonalNotesAsync(Guid userId);

        /// <summary>
        /// Create a new personal note
        /// </summary>
        Task<ServiceResponse<PersonalNoteResponse>> CreatePersonalNoteAsync(Guid userId, CreatePersonalNoteRequest request);

        /// <summary>
        /// Update a personal note
        /// </summary>
        Task<ServiceResponse<PersonalNoteResponse>> UpdatePersonalNoteAsync(Guid userId, Guid noteId, CreatePersonalNoteRequest request);

        /// <summary>
        /// Delete a personal note
        /// </summary>
        Task<ServiceResponse<bool>> DeletePersonalNoteAsync(Guid userId, Guid noteId);
        #endregion

        #region Notifications
        /// <summary>
        /// Get notifications for a user
        /// </summary>
        Task<ServiceResponse<List<UserNotificationResponse>>> GetNotificationsAsync(Guid userId, GetNotificationsRequest request);

        /// <summary>
        /// Mark a notification as read
        /// </summary>
        Task<ServiceResponse<bool>> MarkNotificationAsReadAsync(Guid userId, Guid notificationId);

        /// <summary>
        /// Mark all notifications as read for a user
        /// </summary>
        Task<ServiceResponse<bool>> MarkAllNotificationsAsReadAsync(Guid userId);

        /// <summary>
        /// Get unread notification count
        /// </summary>
        Task<ServiceResponse<int>> GetUnreadNotificationCountAsync(Guid userId);
        #endregion

        #region Dashboard Data
        /// <summary>
        /// Get tasks assigned to a user from all project task boards
        /// </summary>
        Task<ServiceResponse<List<AssignedTaskResponse>>> GetAssignedTasksAsync(Guid userId);

        /// <summary>
        /// Get active projects for a user
        /// </summary>
        Task<ServiceResponse<List<ActiveProjectResponse>>> GetActiveProjectsAsync(Guid userId);
        #endregion
    }
}
