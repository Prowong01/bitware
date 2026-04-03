using BuildLah.Project.Models;

namespace BuildLah.Project.Models
{
    public class QuotationListingResponse
    {
        public Guid Id { get; set; }
        public string QuotationCode { get; set; }
        public string PropertyName { get; set; }
        public decimal TotalAmount { get; set; }
        public QuotationStatus Status { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public Guid CreatedBy { get; set; }
        public string CreatedByName { get; set; }
        public Guid LeadId { get; set; }
    }
}
