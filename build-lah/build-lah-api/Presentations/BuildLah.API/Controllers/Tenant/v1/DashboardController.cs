using BuildLah.Api.Controllers;
using BuildLah.Api.Models;
using BuildLah.Dashboard.Models;
using BuildLah.Dashboard.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace BuildLah.API.Controllers.Tenant.v1
{
    [Route("api/v1/tenant/dashboard")]
    [Authorize]
    [ApiController]
    public class DashboardController : BaseApiController
    {
        private readonly IDashboardService _dashboardService;
        private readonly ITenantWorkContext _workContext;

        public DashboardController(
            IDashboardService dashboardService,
            ITenantWorkContext workContext)
        {
            _dashboardService = dashboardService;
            _workContext = workContext;
        }

        #region Personal Tasks

        /// <summary>
        /// Get all personal tasks for the current user
        /// </summary>
        [Route("personal-tasks")]
        [HttpGet]
        public async Task<IActionResult> GetPersonalTasks([FromQuery] GetPersonalTasksRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _dashboardService.GetPersonalTasksAsync(userId, request);
            return Result(response);
        }

        /// <summary>
        /// Create a new personal task
        /// </summary>
        [Route("personal-tasks")]
        [HttpPost]
        public async Task<IActionResult> CreatePersonalTask([FromBody] CreatePersonalTaskRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _dashboardService.CreatePersonalTaskAsync(userId, request);
            return Result(response);
        }

        /// <summary>
        /// Update a personal task
        /// </summary>
        [Route("personal-tasks/{taskId}")]
        [HttpPut]
        public async Task<IActionResult> UpdatePersonalTask([FromRoute] Guid taskId, [FromBody] CreatePersonalTaskRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _dashboardService.UpdatePersonalTaskAsync(userId, taskId, request);
            return Result(response);
        }

        /// <summary>
        /// Delete a personal task
        /// </summary>
        [Route("personal-tasks/{taskId}")]
        [HttpDelete]
        public async Task<IActionResult> DeletePersonalTask([FromRoute] Guid taskId)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _dashboardService.DeletePersonalTaskAsync(userId, taskId);
            return Result(response);
        }

        #endregion

        #region Personal Notes

        /// <summary>
        /// Get all personal notes for the current user
        /// </summary>
        [Route("notes")]
        [HttpGet]
        public async Task<IActionResult> GetPersonalNotes()
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _dashboardService.GetPersonalNotesAsync(userId);
            return Result(response);
        }

        /// <summary>
        /// Create a new personal note
        /// </summary>
        [Route("notes")]
        [HttpPost]
        public async Task<IActionResult> CreatePersonalNote([FromBody] CreatePersonalNoteRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _dashboardService.CreatePersonalNoteAsync(userId, request);
            return Result(response);
        }

        /// <summary>
        /// Update a personal note
        /// </summary>
        [Route("notes/{noteId}")]
        [HttpPut]
        public async Task<IActionResult> UpdatePersonalNote([FromRoute] Guid noteId, [FromBody] CreatePersonalNoteRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _dashboardService.UpdatePersonalNoteAsync(userId, noteId, request);
            return Result(response);
        }

        /// <summary>
        /// Delete a personal note
        /// </summary>
        [Route("notes/{noteId}")]
        [HttpDelete]
        public async Task<IActionResult> DeletePersonalNote([FromRoute] Guid noteId)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _dashboardService.DeletePersonalNoteAsync(userId, noteId);
            return Result(response);
        }

        #endregion

        #region Notifications

        /// <summary>
        /// Get notifications for the current user
        /// </summary>
        [Route("notifications")]
        [HttpGet]
        public async Task<IActionResult> GetNotifications([FromQuery] GetNotificationsRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _dashboardService.GetNotificationsAsync(userId, request);
            return Result(response);
        }

        /// <summary>
        /// Mark a notification as read
        /// </summary>
        [Route("notifications/{notificationId}/read")]
        [HttpPut]
        public async Task<IActionResult> MarkNotificationAsRead([FromRoute] Guid notificationId)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _dashboardService.MarkNotificationAsReadAsync(userId, notificationId);
            return Result(response);
        }

        /// <summary>
        /// Mark all notifications as read
        /// </summary>
        [Route("notifications/read-all")]
        [HttpPut]
        public async Task<IActionResult> MarkAllNotificationsAsRead()
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _dashboardService.MarkAllNotificationsAsReadAsync(userId);
            return Result(response);
        }

        /// <summary>
        /// Get unread notification count
        /// </summary>
        [Route("notifications/unread-count")]
        [HttpGet]
        public async Task<IActionResult> GetUnreadNotificationCount()
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _dashboardService.GetUnreadNotificationCountAsync(userId);
            return Result(response);
        }

        #endregion

        #region Dashboard Data

        /// <summary>
        /// Get tasks assigned to the current user from all project task boards
        /// </summary>
        [Route("assigned-tasks")]
        [HttpGet]
        public async Task<IActionResult> GetAssignedTasks()
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _dashboardService.GetAssignedTasksAsync(userId);
            return Result(response);
        }

        /// <summary>
        /// Get active projects for the current user
        /// </summary>
        [Route("active-projects")]
        [HttpGet]
        public async Task<IActionResult> GetActiveProjects()
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var response = await _dashboardService.GetActiveProjectsAsync(userId);
            return Result(response);
        }

        #endregion
    }
}
