using BuildLah.Data.Core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Project.Domains
{
    public class PaymentTerm : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public string Name { get; set; }
        public bool IsDefault { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }

        // Navigation properties
        public virtual ICollection<PaymentTermStage> Stages { get; set; } = new List<PaymentTermStage>();
    }
}
