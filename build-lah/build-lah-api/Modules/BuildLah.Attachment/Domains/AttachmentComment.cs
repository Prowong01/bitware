using BuildLah.Data.Core;
using System;

namespace BuildLah.Attachment.Domains
{
    /// <summary>
    /// Comments associated with an attachment
    /// </summary>
    public class AttachmentComment : TenantEntityBase
    {
        /// <summary>
        /// Attachment ID this comment belongs to
        /// </summary>
        public Guid AttachmentId { get; set; }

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

        // Navigation properties
        /// <summary>
        /// Navigation property to the attachment
        /// </summary>
        public Attachment Attachment { get; set; }

        /// <summary>
        /// Navigation property to attachment comment mentions
        /// </summary>
        public ICollection<AttachmentCommentMention> AttachmentCommentMentions { get; set; } = new List<AttachmentCommentMention>();
    }
}

