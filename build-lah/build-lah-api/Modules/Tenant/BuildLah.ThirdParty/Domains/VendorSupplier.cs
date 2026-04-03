using BuildLah.Data.Core;
using BuildLah.Inventory.Domains;
using BuildLah.ThirdParty.Models;

namespace BuildLah.ThirdParty.Domains
{
    public class VendorSupplier : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public ThirdPartyType Type { get; set; }
        public string ContactPerson { get; set; }
        public string? Description { get; set; }
        public string CountryCode { get; set; }
        public string PhoneNumber { get; set; }
        public string CompanyName { get; set; }
        public string AddressLine1 { get; set; }
        public string AddressLine2 { get; set; }
        public string PostalCode { get; set; }
        public string City { get; set; }
        public string State { get; set; }
        public string Country { get; set; }
        public Bank Bank { get; set; }
        public string AccountNumber { get; set; }
        public string AccountName { get; set; }
        public string Remarks { get; set; }
        public ICollection<VendorSupplierCategory> VendorSupplierCategories { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}