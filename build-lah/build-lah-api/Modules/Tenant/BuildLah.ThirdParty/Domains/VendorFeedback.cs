using BuildLah.Data.Core;
using BuildLah.Tenant.Domains;

namespace BuildLah.ThirdParty.Domains
{
    public class VendorFeedback : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public Guid VendorSupplierId { get; set; }
        public VendorSupplier VendorSupplier { get; set; }
        public string Comment { get; set; }
        public Guid CreatedBy { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
        public virtual TenantUser Author { get; set; }
    }
}
