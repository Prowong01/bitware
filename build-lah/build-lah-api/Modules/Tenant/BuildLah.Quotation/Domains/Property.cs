using BuildLah.Data.Core;

namespace BuildLah.Lead.Domains
{
    public class Property : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public string PropertyName { get; set; }
        public string Address { get; set; }
        public string Country { get; set; }
        public string PostCode { get; set; }
        public string City { get; set; }
        public string State { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}