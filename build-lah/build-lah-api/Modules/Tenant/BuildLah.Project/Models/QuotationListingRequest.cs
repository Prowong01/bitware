using BuildLah.Data.Core;
using BuildLah.Library.Core;
using BuildLah.Project.Models;

namespace BuildLah.Project.Models
{
    public class QuotationListingRequest : PagedRequest
    {
        public Guid? LeadId { get; set; }
        public Guid? ProjectId { get; set; }
        public DateTime? CreatedFrom { get; set; }
        public DateTime? CreatedTo { get; set; }
        public QuotationStatus? Status { get; set; }
    }
}
