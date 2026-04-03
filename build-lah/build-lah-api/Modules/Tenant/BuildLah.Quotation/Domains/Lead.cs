using BuildLah.Data.Core;
using BuildLah.Lead.Models;
using BuildLah.Tenant.Domains;
using BuildLah.ThirdParty.Domains;
using BuildLah.Attachment.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Lead.Domains
{
    public class Lead : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public LeadSource Source { get; set; }
        public PropertyType PropertyType { get; set; }
        public Guid PropertyId { get; set; }
        public Property Property { get; set; }
        public decimal Budget { get; set; }
        public LeadStatus Status { get; set; }
        public string Remark { get; set; }
        public Guid HandlerId { get; set; }
        public TenantUser Handler { get; set; }
        public Guid ClientId { get; set; }
        public Client Client { get; set; }
        public ICollection<LeadActivity> Activities { get; set; }
        
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}
