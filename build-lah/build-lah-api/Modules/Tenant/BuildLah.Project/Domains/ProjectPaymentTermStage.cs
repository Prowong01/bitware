using BuildLah.Data.Core;
using BuildLah.Project.Models;
using System;

namespace BuildLah.Project.Domains
{
    /// <summary>
    /// Snapshot of PaymentTermStage for a specific project
    /// Preserves stage configuration even if the original PaymentTermStage is modified or deleted
    /// </summary>
    public class ProjectPaymentTermStage : TenantEntityBase
    {
        public Guid ProjectPaymentTermId { get; set; }
        public int StageNumber { get; set; }
        public string Milestone { get; set; }
        public decimal Percentage { get; set; }

        /// <summary>
        /// Single source of truth for payment stage status
        /// </summary>
        public PaymentStageStatus Status { get; set; }

        public DateTime CreatedAt { get; set; }

        // Navigation properties
        public virtual ProjectPaymentTerm ProjectPaymentTerm { get; set; }
    }
}
