using System;
using System.Collections.Generic;

namespace BuildLah.Project.Models
{
    public class UpdateProjectHandlersRequest
    {
        public Guid ProjectId { get; set; }
        public List<Guid> HandlerUserIds { get; set; } = new List<Guid>();
    }

    public class ProjectHandlerResponse
    {
        public Guid Id { get; set; }
        public Guid ProjectId { get; set; }
        public Guid UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string UserEmail { get; set; } = string.Empty;
        public string UserProfilePictureUrl { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}

