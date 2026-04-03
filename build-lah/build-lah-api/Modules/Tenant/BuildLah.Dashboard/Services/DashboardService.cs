using AutoMapper;
using BuildLah.Attachment.Models;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Dashboard.Domains;
using BuildLah.Dashboard.Dtos.Validators;
using BuildLah.Dashboard.Models;
using BuildLah.Dashboard.Settings;
using BuildLah.Data.Core;
using BuildLah.Notification.Domains;
using BuildLah.Project.Domains;
using BuildLah.Project.Models;
using BuildLah.StorageServices.Models;
using BuildLah.StorageServices.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace BuildLah.Dashboard.Services
{
    public class DashboardService : IDashboardService
    {
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IMapper _mapper;
        private readonly IErrorMessages _errorMessage;
        private readonly DashboardSettings _dashboardSettings;
        private readonly IStorageService _storageService;
        private readonly AttachmentSettings _attachmentSettings;

        public DashboardService(
            ITenantUnitOfWork tenantUow,
            IMapper mapper,
            IErrorMessages errorMessage,
            IOptionsMonitor<DashboardSettings> dashboardSettings,
            IStorageService storageService,
            IOptionsMonitor<AttachmentSettings> attachmentSettings)
        {
            _tenantUow = tenantUow;
            _mapper = mapper;
            _errorMessage = errorMessage;
            _dashboardSettings = dashboardSettings.CurrentValue;
            _storageService = storageService;
            _attachmentSettings = attachmentSettings.CurrentValue;
        }

        #region Personal Tasks

        public async Task<ServiceResponse<List<PersonalTaskResponse>>> GetPersonalTasksAsync(Guid userId, GetPersonalTasksRequest request)
        {
            var serviceResponse = new ServiceResponse<List<PersonalTaskResponse>>();

            try
            {
                var query = _tenantUow.GetRepository<PersonalTask>()
                    .Table(true)
                    .Where(pt => pt.UserId == userId);

                if (request.IsDone.HasValue)
                {
                    query = query.Where(pt => pt.IsDone == request.IsDone.Value);
                }

                var tasks = await query
                    .OrderBy(pt => pt.DisplayOrder)
                    .ThenBy(pt => pt.CreatedAt)
                    .ToListAsync();

                serviceResponse.Data = _mapper.Map<List<PersonalTaskResponse>>(tasks);
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<PersonalTaskResponse>> CreatePersonalTaskAsync(Guid userId, CreatePersonalTaskRequest request)
        {
            var serviceResponse = new ServiceResponse<PersonalTaskResponse>();

            // Validate request
            var validationResult = await new CreatePersonalTaskRequestValidator().ValidateAsync(request);
            if (!validationResult.IsValid)
            {
                serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.First().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                var task = _mapper.Map<PersonalTask>(request);
                task.UserId = userId;

                await _tenantUow.GetRepository<PersonalTask>().InsertAsync(task);

                serviceResponse.Data = _mapper.Map<PersonalTaskResponse>(task);
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<PersonalTaskResponse>> UpdatePersonalTaskAsync(Guid userId, Guid taskId, CreatePersonalTaskRequest request)
        {
            var serviceResponse = new ServiceResponse<PersonalTaskResponse>();

            // Validate request
            var validationResult = await new CreatePersonalTaskRequestValidator().ValidateAsync(request);
            if (!validationResult.IsValid)
            {
                serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.First().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                var task = await _tenantUow.GetRepository<PersonalTask>()
                    .Table(false)
                    .FirstOrDefaultAsync(pt => pt.Id == taskId && pt.UserId == userId);

                if (task == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PERSONAL_TASK_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                task.TaskName = request.TaskName;
                task.IsDone = request.IsDone;
                task.DueDateTime = request.DueDateTime;
                task.DisplayOrder = request.DisplayOrder;

                await _tenantUow.GetRepository<PersonalTask>().UpdateAsync(task);

                serviceResponse.Data = _mapper.Map<PersonalTaskResponse>(task);
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> DeletePersonalTaskAsync(Guid userId, Guid taskId)
        {
            var serviceResponse = new ServiceResponse<bool>();

            try
            {
                var task = await _tenantUow.GetRepository<PersonalTask>()
                    .Table(false)
                    .FirstOrDefaultAsync(pt => pt.Id == taskId && pt.UserId == userId);

                if (task == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PERSONAL_TASK_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                await _tenantUow.GetRepository<PersonalTask>().DeleteAsync(task);

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        #endregion

        #region Personal Notes

        public async Task<ServiceResponse<List<PersonalNoteResponse>>> GetPersonalNotesAsync(Guid userId)
        {
            var serviceResponse = new ServiceResponse<List<PersonalNoteResponse>>();

            try
            {
                var notes = await _tenantUow.GetRepository<PersonalNote>()
                    .Table(true)
                    .Where(pn => pn.UserId == userId)
                    .OrderByDescending(pn => pn.CreatedAt)
                    .ToListAsync();

                serviceResponse.Data = _mapper.Map<List<PersonalNoteResponse>>(notes);
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<PersonalNoteResponse>> CreatePersonalNoteAsync(Guid userId, CreatePersonalNoteRequest request)
        {
            var serviceResponse = new ServiceResponse<PersonalNoteResponse>();

            // Validate request
            var validationResult = await new CreatePersonalNoteRequestValidator().ValidateAsync(request);
            if (!validationResult.IsValid)
            {
                serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.First().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                var note = _mapper.Map<PersonalNote>(request);
                note.UserId = userId;

                await _tenantUow.GetRepository<PersonalNote>().InsertAsync(note);

                serviceResponse.Data = _mapper.Map<PersonalNoteResponse>(note);
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<PersonalNoteResponse>> UpdatePersonalNoteAsync(Guid userId, Guid noteId, CreatePersonalNoteRequest request)
        {
            var serviceResponse = new ServiceResponse<PersonalNoteResponse>();

            // Validate request
            var validationResult = await new CreatePersonalNoteRequestValidator().ValidateAsync(request);
            if (!validationResult.IsValid)
            {
                serviceResponse.AddError(_errorMessage.BadRequest(validationResult.Errors.First().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                var note = await _tenantUow.GetRepository<PersonalNote>()
                    .Table(false)
                    .FirstOrDefaultAsync(pn => pn.Id == noteId && pn.UserId == userId);

                if (note == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PERSONAL_NOTE_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                note.Title = request.Title;
                note.Content = request.Content;

                await _tenantUow.GetRepository<PersonalNote>().UpdateAsync(note);

                serviceResponse.Data = _mapper.Map<PersonalNoteResponse>(note);
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> DeletePersonalNoteAsync(Guid userId, Guid noteId)
        {
            var serviceResponse = new ServiceResponse<bool>();

            try
            {
                var note = await _tenantUow.GetRepository<PersonalNote>()
                    .Table(false)
                    .FirstOrDefaultAsync(pn => pn.Id == noteId && pn.UserId == userId);

                if (note == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PERSONAL_NOTE_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                await _tenantUow.GetRepository<PersonalNote>().DeleteAsync(note);

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        #endregion

        #region Notifications

        public async Task<ServiceResponse<List<UserNotificationResponse>>> GetNotificationsAsync(Guid userId, GetNotificationsRequest request)
        {
            var serviceResponse = new ServiceResponse<List<UserNotificationResponse>>();

            try
            {
                var query = _tenantUow.GetRepository<UserNotification>()
                    .Table(true)
                    .Where(un => un.UserId == userId);

                if (request.IsRead.HasValue)
                {
                    query = query.Where(un => un.IsRead == request.IsRead.Value);
                }

                var notifications = await query
                    .OrderByDescending(un => un.CreatedAt)
                    .Skip(request.Skip)
                    .Take(request.Take)
                    .ToListAsync();

                serviceResponse.Data = _mapper.Map<List<UserNotificationResponse>>(notifications);
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> MarkNotificationAsReadAsync(Guid userId, Guid notificationId)
        {
            var serviceResponse = new ServiceResponse<bool>();

            try
            {
                var notification = await _tenantUow.GetRepository<UserNotification>()
                    .Table(false)
                    .FirstOrDefaultAsync(un => un.Id == notificationId && un.UserId == userId);

                if (notification == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_NOTIFICATION_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                if (!notification.IsRead)
                {
                    notification.IsRead = true;
                    notification.ReadAt = DateTime.UtcNow;

                    await _tenantUow.GetRepository<UserNotification>().UpdateAsync(notification);
                }

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> MarkAllNotificationsAsReadAsync(Guid userId)
        {
            var serviceResponse = new ServiceResponse<bool>();

            _tenantUow.BeginTransaction();

            try
            {
                var unreadNotifications = await _tenantUow.GetRepository<UserNotification>()
                    .Table(false)
                    .Where(un => un.UserId == userId && !un.IsRead)
                    .ToListAsync();

                if (unreadNotifications.Any())
                {
                    foreach (var notification in unreadNotifications)
                    {
                        notification.IsRead = true;
                        notification.ReadAt = DateTime.UtcNow;
                        await _tenantUow.GetRepository<UserNotification>().UpdateAsync(notification);
                    }
                }

                _tenantUow.CommitTransaction();

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<int>> GetUnreadNotificationCountAsync(Guid userId)
        {
            var serviceResponse = new ServiceResponse<int>();

            try
            {
                var count = await _tenantUow.GetRepository<UserNotification>()
                    .Table(true)
                    .Where(un => un.UserId == userId && !un.IsRead)
                    .CountAsync();

                serviceResponse.Data = count;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        #endregion

        #region Dashboard Data

        public async Task<ServiceResponse<List<AssignedTaskResponse>>> GetAssignedTasksAsync(Guid userId)
        {
            var serviceResponse = new ServiceResponse<List<AssignedTaskResponse>>();

            try
            {
                // Get all task board items where the user is an assignee
                var assignedTasks = await _tenantUow.GetRepository<ProjectTaskBoardItem>()
                    .Table(true)
                    .Include(pti => pti.TaskBoard)
                        .ThenInclude(tb => tb.Project)
                    .Include(pti => pti.Assignees)
                        .ThenInclude(a => a.AssigneeUser)
                    .Where(pti => !pti.IsHeader && pti.Assignees.Any(a => a.AssigneeUserId == userId))
                    .OrderByDescending(pti => pti.CreatedAt)
                    .Take(_dashboardSettings.MaxAssignedTasks)
                    .ToListAsync();

                // Get all assignee user IDs
                var assigneeUserIds = assignedTasks
                    .SelectMany(t => t.Assignees.Select(a => a.AssigneeUserId))
                    .Distinct()
                    .ToList();

                // Get user details
                var users = await _tenantUow.GetRepository<BuildLah.Tenant.Domains.TenantUser>()
                    .Table(true)
                    .Where(u => assigneeUserIds.Contains(u.Id))
                    .ToListAsync();

                // Get profile attachment IDs
                var profileAttachmentIds = users
                    .Where(u => u.ProfileAttachmentId.HasValue)
                    .Select(u => u.ProfileAttachmentId.Value)
                    .Distinct()
                    .ToList();

                // Get attachments
                var attachments = await _tenantUow.GetRepository<BuildLah.Attachment.Domains.Attachment>()
                    .Table(true)
                    .Where(a => profileAttachmentIds.Contains(a.Id))
                    .ToDictionaryAsync(a => a.Id, a => a);

                // Build profile picture dictionary
                var profilePictureDict = new Dictionary<Guid, string>();
                foreach (var user in users)
                {
                    if (user.ProfileAttachmentId.HasValue && !profilePictureDict.ContainsKey(user.Id))
                    {
                        if (attachments.TryGetValue(user.ProfileAttachmentId.Value, out var attachment))
                        {
                            var (displayResult, displayUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                                _attachmentSettings.ContainerName,
                                attachment.BlobPath,
                                TimeSpan.FromHours(1),
                                attachment.ContentType,
                                null);

                            if (displayResult == SASResult.Successful)
                            {
                                profilePictureDict[user.Id] = displayUri.ToString();
                            }
                        }
                    }
                }

                var response = assignedTasks.Select(task => new AssignedTaskResponse
                {
                    Id = task.Id,
                    TaskBoardId = task.TaskBoardId,
                    ProjectId = task.TaskBoard.ProjectId,
                    ProjectCode = task.TaskBoard.Project.ProjectCode,
                    ProjectName = task.TaskBoard.Project.ProjectName,
                    TaskBoardName = task.TaskBoard.TaskBoardName,
                    TaskName = task.TaskName ?? string.Empty,
                    IsDone = task.IsDone,
                    DueDateTime = task.DueDateTime,
                    Assignees = task.Assignees.Select(a => new AssigneeInfo
                    {
                        UserId = a.AssigneeUserId,
                        UserName = a.AssigneeUser.FullName,
                        UserProfilePictureUrl = profilePictureDict.ContainsKey(a.AssigneeUserId)
                            ? profilePictureDict[a.AssigneeUserId]
                            : string.Empty
                    }).ToList(),
                    CreatedAt = task.CreatedAt
                }).ToList();

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<List<ActiveProjectResponse>>> GetActiveProjectsAsync(Guid userId)
        {
            var serviceResponse = new ServiceResponse<List<ActiveProjectResponse>>();

            try
            {
                // Get active projects where user is involved as handler
                var activeProjects = await _tenantUow.GetRepository<BuildLah.Project.Domains.Project>()
                    .Table(true)
                    .Include(p => p.ProjectHandlers)
                    .Where(p => p.Status == ProjectStatus.Ongoing &&
                               p.ProjectHandlers.Any(ph => ph.UserId == userId))
                    .OrderByDescending(p => p.CreatedAt)
                    .Take(_dashboardSettings.MaxActiveProjects)
                    .ToListAsync();

                var response = activeProjects.Select(project => new ActiveProjectResponse
                {
                    Id = project.Id,
                    ProjectCode = project.ProjectCode,
                    ProjectName = project.ProjectName,
                    ClientName = project.ClientName ?? string.Empty,
                    ProjectProgress = project.ProjectProgress,
                    CurrentProgress = project.CurrentProgress ?? string.Empty,
                    ProjectImageUrl = null // Will be populated if project attachments are available
                }).ToList();

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        #endregion
    }
}
