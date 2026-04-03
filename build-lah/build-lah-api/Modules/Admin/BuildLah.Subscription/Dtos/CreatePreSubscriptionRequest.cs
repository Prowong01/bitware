using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Subscription.Dtos
{
    public class CreatePreSubscriptionRequest
    {
        public Guid ProductCurrencyId { get; set; }
        public string CompanyName { get; set; }
        public string TenantId { get; set; }
        public string AdminName { get; set; }
        public string IdentityNo { get; set; }
        public string Email { get; set; }
        public string PhoneNumber { get; set; }
        public string PasswordHash { get; set; }
    }
}
