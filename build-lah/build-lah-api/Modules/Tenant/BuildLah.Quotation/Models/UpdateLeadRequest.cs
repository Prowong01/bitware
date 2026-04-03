using BuildLah.Lead.Models;
using BuildLah.ThirdParty.Dtos.UpdateClient;

namespace BuildLah.Lead.Models
{
    public class UpdateLeadRequest
    {
        public Guid Id { get; set; }
        public LeadSource Source { get; set; }
        public PropertyType PropertyType { get; set; }
        public UpdatePropertyRequest Property { get; set; }
        public decimal Budget { get; set; }
        public LeadStatus Status { get; set; }
        public string Remark { get; set; }
        public Guid HandlerId { get; set; }
        public UpdateClientRequest Client { get; set; }
    }
}