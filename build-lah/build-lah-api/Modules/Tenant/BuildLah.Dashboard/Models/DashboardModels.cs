using System;
using System.Collections.Generic;

namespace BuildLah.Dashboard.Models
{
    /// <summary>
    /// Response for assigned task from project task boards
    /// </summary>
    public class AssignedTaskResponse
    {
        public Guid Id { get; set; }
        public Guid TaskBoardId { get; set; }
        public Guid ProjectId { get; set; }
        public string ProjectCode { get; set; } = string.Empty;
        public string ProjectName { get; set; } = string.Empty;
        public string TaskBoardName { get; set; } = string.Empty;
        public string TaskName { get; set; } = string.Empty;
        public bool IsDone { get; set; }
        public DateTime? DueDateTime { get; set; }
        public List<AssigneeInfo> Assignees { get; set; } = new List<AssigneeInfo>();
        public DateTime CreatedAt { get; set; }
    }

    /// <summary>
    /// Assignee information
    /// </summary>
    public class AssigneeInfo
    {
        public Guid UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string UserProfilePictureUrl { get; set; } = string.Empty;
    }

    /// <summary>
    /// Response for active project in dashboard
    /// </summary>
    public class ActiveProjectResponse
    {
        public Guid Id { get; set; }
        public string ProjectCode { get; set; } = string.Empty;
        public string ProjectName { get; set; } = string.Empty;
        public string ClientName { get; set; } = string.Empty;
        public decimal ProjectProgress { get; set; }
        public string CurrentProgress { get; set; } = string.Empty;
        public string? ProjectImageUrl { get; set; }
    }
}
