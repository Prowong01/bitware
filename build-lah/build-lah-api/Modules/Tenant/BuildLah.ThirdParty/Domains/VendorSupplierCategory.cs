using BuildLah.Data.Core;
using BuildLah.Inventory.Domains;

namespace BuildLah.ThirdParty.Domains
{
    public class VendorSupplierCategory : TenantEntityBase
    {
        public VendorSupplier VendorSupplier { get; set; }
        public Category Category { get; set; }
    }
}