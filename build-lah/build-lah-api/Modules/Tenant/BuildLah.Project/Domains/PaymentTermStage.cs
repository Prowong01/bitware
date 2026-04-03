using BuildLah.Data.Core;
using System;

namespace BuildLah.Project.Domains
{
    public class PaymentTermStage : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public Guid PaymentTermId { get; set; }
        public int StageNumber { get; set; }
        public string Milestone { get; set; }
        public decimal Percentage { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }

        // Navigation properties
        public virtual PaymentTerm PaymentTerm { get; set; }
    }
}
