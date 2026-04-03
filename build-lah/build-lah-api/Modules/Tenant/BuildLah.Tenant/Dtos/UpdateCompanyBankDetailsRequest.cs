using System;

namespace BuildLah.Tenant.Dtos
{
    public class UpdateCompanyBankDetailsRequest
    {
        public string BankName { get; set; }
        public string AccountName { get; set; }
        public string AccountNumber { get; set; }
    }
}
