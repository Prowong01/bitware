using System;

namespace BuildLah.Tenant.Dtos
{
    public class CompanyBankDetailsListingResponse
    {
        public Guid Id { get; set; }
        public string BankName { get; set; }
        public string AccountNumber { get; set; }
        public string AccountName { get; set; }
        public bool IsDefault { get; set; }
    }
}
