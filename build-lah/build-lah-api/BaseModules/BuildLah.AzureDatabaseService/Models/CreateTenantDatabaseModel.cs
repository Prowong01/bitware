using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.AzureDatabaseService.Models
{
    public class CreateTenantDatabaseModel
    {
        public string CompanyName { get; set; }
        public string TenantId { get; set; }
        public string FullName { get; set; }
        public string IdentityNo { get; set; } // For example, IC number in Malaysia
        public string Email { get; set; }
        public string PhoneNumber { get; set; }
        public string PasswordHash { get; set; }
    }
}
