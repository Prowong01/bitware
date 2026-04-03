using System;
using System.Collections.Generic;
using BuildLah.Data.Core;
using BuildLah.Attachment.Domains;
using BuildLah.Lead.Models;

namespace BuildLah.Lead.Domains
{
    public class LeadActivity : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public Guid LeadId { get; set; }
        public Lead Lead { get; set; }
        public string ActivityName { get; set; }
        public ActivityStatus Status { get; set; }
        public DateTime FollowUpDate { get; set; }
        public TimeSpan FollowUpTime { get; set; }
        public ICollection<LeadActivityAttendee> Attendees { get; set; } = new List<LeadActivityAttendee>();
        public string ActivityLocation { get; set; }
        public string Notes { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}