using BuildLah.Project.Models;

namespace BuildLah.Project.Models
{
    public class ExportQuotationsModel
    {
        public string QuotationCode { get; set; }
        public string PropertyName { get; set; }
        public string Location { get; set; }
        public string Status { get; set; }
        public decimal Amount { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? StartedAt { get; set; }
        public DateTime? CompletedAt { get; set; }
    }
}
