using BuildLah.Data.Core;
using System;
using System.Collections.Generic;

namespace BuildLah.Project.Domains
{
    /// <summary>
    /// Comments associated with a project
    /// </summary>
    public class ProjectComment : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        /// <summary>
        /// Project ID this comment belongs to
        /// </summary>
        public Guid ProjectId { get; set; }

        /// <summary>
        /// User ID who created the comment
        /// </summary>
        public Guid CommentedBy { get; set; }

        /// <summary>
        /// The comment text
        /// </summary>
        public string Comment { get; set; }

        /// <summary>
        /// Date and time when the comment was created
        /// </summary>
        public DateTime CreatedAt { get; set; }

        /// <summary>
        /// Date and time when the comment was last modified
        /// </summary>
        public DateTime? ModifiedAt { get; set; }

        /// <summary>
        /// Soft delete flag
        /// </summary>
        public bool IsDeleted { get; set; }

        /// <summary>
        /// Date and time when the comment was deleted
        /// </summary>
        public DateTime? DeletedAt { get; set; }

        // Navigation properties
        /// <summary>
        /// Navigation property to the project
        /// </summary>
        public Project Project { get; set; }

        /// <summary>
        /// Navigation property to the comment mentions
        /// </summary>
        public ICollection<ProjectCommentMentions> Mentions { get; set; } = new List<ProjectCommentMentions>();
    }
}

