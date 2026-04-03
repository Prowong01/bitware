using System;
using System.Collections.Generic;

namespace BuildLah.Project.Models
{
    /// <summary>
    /// Request to create a new empty task board
    /// </summary>
    public class CreateProjectTaskBoardRequest
    {
        public Guid ProjectId { get; set; }
        public string TaskBoardName { get; set; } = string.Empty;
    }

    /// <summary>
    /// Request to create a new task board item (can be either a header or a task)
    /// </summary>
    public class CreateProjectTaskBoardItemRequest
    {
        public Guid TaskBoardId { get; set; }
        public bool IsHeader { get; set; }
        public string? HeaderText { get; set; }
        public string? TaskName { get; set; }
        public bool IsDone { get; set; }
        public DateTime? DueDateTime { get; set; }
        public List<Guid>? AssigneeUserIds { get; set; }
        public int DisplayOrder { get; set; }
    }

    /// <summary>
    /// Response model for task board item assignee
    /// </summary>
    public class ProjectTaskBoardItemAssigneeResponse
    {
        public Guid UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string UserProfilePictureUrl { get; set; } = string.Empty;
    }

    /// <summary>
    /// Response model for task board item
    /// </summary>
    public class ProjectTaskBoardItemResponse
    {
        public Guid Id { get; set; }
        public Guid TaskBoardId { get; set; }
        public bool IsHeader { get; set; }
        public string? HeaderText { get; set; }
        public string? TaskName { get; set; }
        public bool IsDone { get; set; }
        public DateTime? DueDateTime { get; set; }
        public List<ProjectTaskBoardItemAssigneeResponse> Assignees { get; set; } = new List<ProjectTaskBoardItemAssigneeResponse>();
        public int DisplayOrder { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
    }

    /// <summary>
    /// Response model for task board listing
    /// </summary>
    public class ProjectTaskBoardResponse
    {
        public Guid Id { get; set; }
        public Guid ProjectId { get; set; }
        public string TaskBoardName { get; set; } = string.Empty;
        public List<ProjectTaskBoardItemResponse> TaskBoardItems { get; set; } = new List<ProjectTaskBoardItemResponse>();
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
    }

    /// <summary>
    /// Request to rearrange task board items by updating their display order
    /// </summary>
    public class RearrangeProjectTaskBoardItemsRequest
    {
        public Guid TaskBoardId { get; set; }
        public List<RearrangeTaskBoardItem> Items { get; set; } = new List<RearrangeTaskBoardItem>();
    }

    /// <summary>
    /// Item in the rearrange request with task board item ID and new display order
    /// </summary>
    public class RearrangeTaskBoardItem
    {
        public Guid TaskBoardItemId { get; set; }
        public int DisplayOrder { get; set; }
    }
}
