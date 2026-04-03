using System;
using System.Collections.Generic;
using BuildLah.Library.Core;

namespace BuildLah.Project.Models
{
    public class TimelineListingRequest : PagedRequest
    {
        public Guid ProjectId { get; set; }
        public ProjectTimelineStatus? Status { get; set; }
    }

    public class AddProjectTimelineModel
    {
        public Guid ProjectId { get; set; }
        public ProjectTimelineCategory Category { get; set; }
        public string Description { get; set; }
        public DateTime StartAt { get; set; }
        public DateTime EndAt { get; set; }
        public ProjectTimelineStatus Status { get; set; }
        public string Remarks { get; set; }
    }

    public class ProjectTimelineResponse
    {
        public Guid Id { get; set; }
        public Guid ProjectId { get; set; }
        public ProjectTimelineCategory Category { get; set; }
        public string Description { get; set; }
        public DateTime StartAt { get; set; }
        public DateTime EndAt { get; set; }
        public ProjectTimelineStatus Status { get; set; }
        public string Remarks { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
    }
}


