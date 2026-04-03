using BuildLah.Data.Core;
using System;
using System.Collections.Generic;

namespace BuildLah.Project.Domains
{
    /// <summary>
    /// Individual items/tasks within a task board
    /// </summary>
    public class ProjectTaskBoardItem : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        /// <summary>
        /// Task board ID this item belongs to
        /// </summary>
        public Guid TaskBoardId { get; set; }

        /// <summary>
        /// True if this is a header, false if this is a task
        /// </summary>
        public bool IsHeader { get; set; }

        /// <summary>
        /// Header text (only used when IsHeader is true)
        /// </summary>
        public string? HeaderText { get; set; }

        /// <summary>
        /// Task name/description (only used when IsHeader is false)
        /// </summary>
        public string? TaskName { get; set; }

        /// <summary>
        /// Whether the task is done/completed (only used when IsHeader is false)
        /// </summary>
        public bool IsDone { get; set; }

        /// <summary>
        /// Due date and time for the task
        /// </summary>
        public DateTime? DueDateTime { get; set; }

        /// <summary>
        /// Display order/sequence within the task board
        /// </summary>
        public int DisplayOrder { get; set; }

        /// <summary>
        /// Date and time when the item was created
        /// </summary>
        public DateTime CreatedAt { get; set; }

        /// <summary>
        /// Date and time when the item was last modified
        /// </summary>
        public DateTime? ModifiedAt { get; set; }

        /// <summary>
        /// Soft delete flag
        /// </summary>
        public bool IsDeleted { get; set; }

        /// <summary>
        /// Date and time when the item was deleted
        /// </summary>
        public DateTime? DeletedAt { get; set; }

        // Navigation properties
        /// <summary>
        /// Navigation property to the task board
        /// </summary>
        public ProjectTaskBoard TaskBoard { get; set; }

        /// <summary>
        /// Navigation property to assignees (many-to-many relationship)
        /// </summary>
        public ICollection<ProjectTaskBoardItemAssignee> Assignees { get; set; } = new List<ProjectTaskBoardItemAssignee>();
    }
}

