using BuildLah.Library.Core;
using BuildLah.Lead.Models;

namespace BuildLah.Lead.Models
{
    public class GetLeadsRequest : PagedRequest
    {
        public List<LeadSource>? Sources { get; set; }
        public List<LeadStatus>? Statuses { get; set; }
        public List<PropertyType>? PropertyTypes { get; set; }
        public List<Guid>? HandlerIds { get; set; }
        public List<Guid>? ClientIds { get; set; }
        public decimal? MinBudget { get; set; }
        public decimal? MaxBudget { get; set; }
        public DateTime? FromDate { get; set; }
        public DateTime? ToDate { get; set; }
    }
}