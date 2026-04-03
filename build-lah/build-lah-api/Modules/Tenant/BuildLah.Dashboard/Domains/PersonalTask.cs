using BuildLah.Data.Core;
using System;

namespace BuildLah.Dashboard.Domains
{
    /// <summary>
    /// Personal task for a user (not tied to any project)
    /// Similar to ProjectTaskBoardItem but for personal use
    /// </summary>
    public class PersonalTask : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        /// <summary>
        /// User ID who owns this task
        /// </summary>
        public Guid UserId { get; set; }

        /// <summary>
        /// Task description
        /// </summary>
        public string TaskName { get; set; } = string.Empty;

        /// <summary>
        /// Whether the task is completed
        /// </summary>
        public bool IsDone { get; set; }

        /// <summary>
        /// Due date and time for the task
        /// </summary>
        public DateTime? DueDateTime { get; set; }

        /// <summary>
        /// Display order for sorting
        /// </summary>
        public int DisplayOrder { get; set; }

        /// <summary>
        /// Date and time when the task was created
        /// </summary>
        public DateTime CreatedAt { get; set; }

        /// <summary>
        /// Date and time when the task was last modified
        /// </summary>
        public DateTime? ModifiedAt { get; set; }

        /// <summary>
        /// Soft delete flag
        /// </summary>
        public bool IsDeleted { get; set; }

        /// <summary>
        /// Date and time when the task was deleted
        /// </summary>
        public DateTime? DeletedAt { get; set; }
    }
}
