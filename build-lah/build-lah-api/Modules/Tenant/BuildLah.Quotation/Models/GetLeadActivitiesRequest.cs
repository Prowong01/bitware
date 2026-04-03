using BuildLah.Lead.Models;
using BuildLah.Library.Core;

namespace BuildLah.Lead.Models
{
    public class GetLeadActivitiesRequest : PagedRequest
    {
        public Guid LeadId { get; set; }
        public List<ActivityStatus>? Statuses { get; set; }
        public DateTime? FromDate { get; set; }
        public DateTime? ToDate { get; set; }
    }
}