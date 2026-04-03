using System;
using BuildLah.Data.Core;

namespace BuildLah.Lead.Domains
{
    public class LeadActivityAttendee : TenantEntityBase
    {
        public Guid LeadActivityId { get; set; }
        public LeadActivity LeadActivity { get; set; }

        public Guid AttendeeId { get; set; }
        public BuildLah.Tenant.Domains.TenantUser Attendee { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}
