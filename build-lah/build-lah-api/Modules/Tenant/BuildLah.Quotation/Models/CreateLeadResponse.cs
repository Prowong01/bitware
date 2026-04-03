namespace BuildLah.Lead.Models
{
    public class CreateLeadResponse
    {
        public Guid Id { get; set; }
        public LeadSource Source { get; set; }
        public PropertyType PropertyType { get; set; }
        public string PropertyName { get; set; }
        public decimal Budget { get; set; }
        public LeadStatus Status { get; set; }
        public string HandlerName { get; set; }
        public string ClientName { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}