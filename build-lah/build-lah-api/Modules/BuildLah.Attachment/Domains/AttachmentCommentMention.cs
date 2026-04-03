using BuildLah.Data.Core;
using System;

namespace BuildLah.Attachment.Domains
{
    /// <summary>
    /// User mentions in attachment comments
    /// </summary>
    public class AttachmentCommentMention : TenantEntityBase
    {
        /// <summary>
        /// Attachment comment ID this mention belongs to
        /// </summary>
        public Guid AttachmentCommentId { get; set; }

        /// <summary>
        /// User ID who is mentioned in the comment
        /// </summary>
        public Guid MentionedUserId { get; set; }

        // Navigation properties
        /// <summary>
        /// Navigation property to the attachment comment
        /// </summary>
        public AttachmentComment AttachmentComment { get; set; }
    }
}

