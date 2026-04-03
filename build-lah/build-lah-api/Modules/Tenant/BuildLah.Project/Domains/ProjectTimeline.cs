using BuildLah.Data.Core;
using BuildLah.Project.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Project.Domains
{
    public class ProjectTimeline : TenantEntityBase, IUpdateEntity
    {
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
