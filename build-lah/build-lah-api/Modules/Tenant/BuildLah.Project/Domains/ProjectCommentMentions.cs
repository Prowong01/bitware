using BuildLah.Data.Core;
using System;

namespace BuildLah.Project.Domains
{
    /// <summary>
    /// Junction table linking ProjectComments to mentioned users
    /// </summary>
    public class ProjectCommentMentions : TenantEntityBase
    {
        /// <summary>
        /// Project Comment ID this mention belongs to
        /// </summary>
        public Guid ProjectCommentId { get; set; }

        /// <summary>
        /// User ID who was mentioned in the comment
        /// </summary>
        public Guid MentionedUserId { get; set; }

        // Navigation properties
        /// <summary>
        /// Navigation property to the project comment
        /// </summary>
        public ProjectComment ProjectComment { get; set; }

        /// <summary>
        /// Navigation property to the mentioned user
        /// </summary>
        public BuildLah.Tenant.Domains.TenantUser MentionedUser { get; set; }
    }
}

