using BuildLah.AzureDatabaseService.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Authentication.Dtos
{
    public class TenantRegisterRequest
    {
        public string TenantId { get; set; }
        public string CompanyName { get; set; }
        public string AdminName { get; set; }
        public string Email { get; set; }
        public string IdentityNo { get; set; } // For example, IC number in Malaysia
        public string PhoneNumber { get; set; }
        public string Password { get; set; }
        public Guid ProductCurrencyId { get; set; }
    }
}
