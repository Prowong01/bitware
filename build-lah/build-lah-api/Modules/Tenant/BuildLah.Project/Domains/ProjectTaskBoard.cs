using BuildLah.Data.Core;
using System;

namespace BuildLah.Project.Domains
{
    /// <summary>
    /// Task board for project management
    /// Contains task board items stored in a separate table
    /// </summary>
    public class ProjectTaskBoard : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        /// <summary>
        /// Project ID this task board belongs to
        /// </summary>
        public Guid ProjectId { get; set; }

        /// <summary>
        /// Name of the task board
        /// </summary>
        public string TaskBoardName { get; set; }

        /// <summary>
        /// Date and time when the task board was created
        /// </summary>
        public DateTime CreatedAt { get; set; }

        /// <summary>
        /// Date and time when the task board was last modified
        /// </summary>
        public DateTime? ModifiedAt { get; set; }

        /// <summary>
        /// Soft delete flag
        /// </summary>
        public bool IsDeleted { get; set; }

        /// <summary>
        /// Date and time when the task board was deleted
        /// </summary>
        public DateTime? DeletedAt { get; set; }

        // Navigation properties
        /// <summary>
        /// Navigation property to the project
        /// </summary>
        public Project Project { get; set; }

        /// <summary>
        /// Navigation property to task board items
        /// </summary>
        public ICollection<ProjectTaskBoardItem> TaskBoardItems { get; set; } = new List<ProjectTaskBoardItem>();
    }
}

