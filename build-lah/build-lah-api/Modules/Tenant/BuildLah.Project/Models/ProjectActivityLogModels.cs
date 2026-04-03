using BuildLah.Library.Core;
using System;

namespace BuildLah.Project.Models
{
    public class ProjectActivityLogRequest : PagedRequest
    {
        public Guid ProjectId { get; set; }

        public ProjectActivityLogRequest()
        {
            IsOrderByDesc = true;
        }
    }

    public class ProjectActivityLogResponse
    {
        public string Description { get; set; } = string.Empty;
        public DateTime Timestamp { get; set; }
        public string UserName { get; set; } = string.Empty;
    }
}

