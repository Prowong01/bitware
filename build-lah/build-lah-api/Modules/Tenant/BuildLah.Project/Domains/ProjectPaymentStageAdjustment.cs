using BuildLah.Data.Core;
using System;

namespace BuildLah.Project.Domains
{
    public class ProjectPaymentStageAdjustment : TenantEntityBase, ITenantDeleteEntity
    {
        public Guid ProjectId { get; set; }
        public Guid ProjectPaymentTermStageId { get; set; }
        public Guid ProjectVarianceId { get; set; }
        public decimal AdjustmentAmount { get; set; }
        public DateTime CreatedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }

        // Navigation properties
        public virtual Domains.Project Project { get; set; }
        public virtual ProjectPaymentTermStage ProjectPaymentTermStage { get; set; }
        public virtual ProjectVariance ProjectVariance { get; set; }
    }
}
