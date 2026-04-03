using BuildLah.Attachment.Domains;
using BuildLah.Data.Core;

namespace BuildLah.ThirdParty.Domains
{
    public class Catalogue : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public Guid VendorSupplierId { get; set; }
        public VendorSupplier VendorSupplier { get; set; }
        public string Name { get; set; }
        public Guid AttachmentId { get; set; }
        public BuildLah.Attachment.Domains.Attachment Attachment { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}
