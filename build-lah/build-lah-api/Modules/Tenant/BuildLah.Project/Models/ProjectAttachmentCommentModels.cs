using BuildLah.Library.Core;
using System;
using System.Collections.Generic;

namespace BuildLah.Project.Models
{
    public class ProjectAttachmentCommentListingRequest : PagedRequest
    {
        public Guid AttachmentId { get; set; }
        public DateTime? CreatedFrom { get; set; }
        public DateTime? CreatedTo { get; set; }

        public ProjectAttachmentCommentListingRequest()
        {
            IsOrderByDesc = false;
            OrderBy = "CreatedAt";
        }
    }

    public class AddProjectAttachmentCommentRequest
    {
        public Guid AttachmentId { get; set; }
        public string Comment { get; set; } = string.Empty;
        public List<Guid> MentionedUserIds { get; set; } = new List<Guid>();
    }

    public class ProjectAttachmentCommentListingResponse
    {
        public Guid Id { get; set; }
        public Guid AttachmentId { get; set; }
        public Guid CommentedBy { get; set; }
        public string CommentedByName { get; set; } = string.Empty;
        public string CommentedByProfilePictureUrl { get; set; } = string.Empty;
        public string Comment { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public List<MentionedUserResponse> MentionedUsers { get; set; } = new List<MentionedUserResponse>();
    }

    public class MentionedUserResponse
    {
        public Guid UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string UserProfilePictureUrl { get; set; } = string.Empty;
    }
}

