using BuildLah.Lead.Models;

namespace BuildLah.Lead.Models
{
    public class GetLeadsResponse
    {
        public Guid Id { get; set; }
        public LeadSource Source { get; set; }
        public string SourceDisplayName { get; set; }
        public PropertyType PropertyType { get; set; }
        public string PropertyTypeDisplayName { get; set; }
        public string PropertyName { get; set; }
        public decimal Budget { get; set; }
        public LeadStatus Status { get; set; }
        public string StatusDisplayName { get; set; }
        public string HandlerName { get; set; }
        public string ClientName { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
    }
}