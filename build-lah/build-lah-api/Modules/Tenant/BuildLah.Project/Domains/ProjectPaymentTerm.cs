using BuildLah.Data.Core;
using System;
using System.Collections.Generic;

namespace BuildLah.Project.Domains
{
    /// <summary>
    /// Snapshot of PaymentTerm at the time it was associated with a project
    /// Preserves payment term configuration even if the original PaymentTerm is modified or deleted
    /// </summary>
    public class ProjectPaymentTerm : TenantEntityBase
    {
        public Guid ProjectId { get; set; }
        public string Name { get; set; }
        public DateTime CreatedAt { get; set; }

        // Navigation properties
        public virtual Project Project { get; set; }
        public virtual ICollection<ProjectPaymentTermStage> Stages { get; set; } = new List<ProjectPaymentTermStage>();
    }
}
