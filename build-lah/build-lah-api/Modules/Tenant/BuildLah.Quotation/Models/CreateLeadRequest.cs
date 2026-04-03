using BuildLah.Lead.Models;
using BuildLah.ThirdParty.Dtos.CreateClient;

namespace BuildLah.Lead.Models
{
    public class CreateLeadRequest
    {
        public LeadSource Source { get; set; }
        public PropertyType PropertyType { get; set; }
        public CreatePropertyRequest Property { get; set; }
        public decimal Budget { get; set; }
        public LeadStatus Status { get; set; }
        public string Remark { get; set; }
        public Guid HandlerId { get; set; }
        public CreateClientRequest Client { get; set; }
    }
}