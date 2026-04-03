using BuildLah.Library.Core;
using System;

namespace BuildLah.Project.Models
{
    public class ProjectCommentListingRequest
    {
        public Guid ProjectId { get; set; }
    }

    public class AddProjectCommentRequest
    {
        public Guid ProjectId { get; set; }
        public string Comment { get; set; } = string.Empty;
        public List<Guid> MentionedUserIds { get; set; } = new List<Guid>();
    }

    public class ProjectCommentListingResponse
    {
        public Guid Id { get; set; }
        public Guid ProjectId { get; set; }
        public Guid CommentedBy { get; set; }
        public string CommentedByName { get; set; } = string.Empty;
        public string Comment { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public List<MentionedUserInfo> MentionedUsers { get; set; } = new List<MentionedUserInfo>();
    }

    public class MentionedUserInfo
    {
        public Guid UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string UserProfilePictureUrl {  get; set; } = string.Empty;
    }
}

