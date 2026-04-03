using BuildLah.Data.Core;
using System;

namespace BuildLah.Tenant.Domains
{
    public class CompanyBankDetails : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public string BankName { get; set; }
        public string AccountName { get; set; }
        public string AccountNumber { get; set; }
        public bool IsDefault { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}
