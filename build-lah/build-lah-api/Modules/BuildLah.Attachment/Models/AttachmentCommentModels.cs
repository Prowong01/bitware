using BuildLah.Library.Core;
using System;
using System.Collections.Generic;

namespace BuildLah.Attachment.Models
{
    public class AttachmentCommentListingRequest : PagedRequest
    {
        public Guid AttachmentId { get; set; }
        public DateTime? CreatedFrom { get; set; }
        public DateTime? CreatedTo { get; set; }

        public AttachmentCommentListingRequest()
        {
            IsOrderByDesc = false;
            OrderBy = "CreatedAt";
        }
    }

    public class AddAttachmentCommentRequest
    {
        public Guid AttachmentId { get; set; }
        public string Comment { get; set; } = string.Empty;
        public List<Guid> MentionedUserIds { get; set; } = new List<Guid>();
    }

    public class AttachmentCommentListingResponse
    {
        public Guid Id { get; set; }
        public Guid AttachmentId { get; set; }
        public Guid CommentedBy { get; set; }
        public string CommentedByName { get; set; } = string.Empty;
        public string Comment { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public List<MentionedUserResponse> MentionedUsers { get; set; } = new List<MentionedUserResponse>();
    }

    public class MentionedUserResponse
    {
        public Guid UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
    }
}

