using BuildLah.Data.Core;
using System;

namespace BuildLah.Dashboard.Domains
{
    /// <summary>
    /// Personal note for a user
    /// </summary>
    public class PersonalNote : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        /// <summary>
        /// User ID who owns this note
        /// </summary>
        public Guid UserId { get; set; }

        /// <summary>
        /// Note title
        /// </summary>
        public string Title { get; set; } = string.Empty;

        /// <summary>
        /// Note content
        /// </summary>
        public string Content { get; set; } = string.Empty;

        /// <summary>
        /// Date and time when the note was created
        /// </summary>
        public DateTime CreatedAt { get; set; }

        /// <summary>
        /// Date and time when the note was last modified
        /// </summary>
        public DateTime? ModifiedAt { get; set; }

        /// <summary>
        /// Soft delete flag
        /// </summary>
        public bool IsDeleted { get; set; }

        /// <summary>
        /// Date and time when the note was deleted
        /// </summary>
        public DateTime? DeletedAt { get; set; }
    }
}
