using BuildLah.AzureDatabaseService.Models;
using BuildLah.Data.Core;
using BuildLah.Subscription.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Subscription.Domains
{
    public class PreSubscription : MasterEntityBase, IUpdateEntity, IMasterDeleteEntity
    {
        public string CompanyName { get; set; }
        public string TenantId { get; set; }
        public string AdminName { get; set; }
        public string Email { get; set; }
        public string PasswordHash { get; set; }
        public string IdentityNo { get; set; }
        public string PhoneNumber { get; set; }
        public Guid ProductCurrencyId { get; set; }
        public PoolCategory PoolCategory { get; set; }
        public PreSubscriptionStatus Status { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
        public string? VerificationToken { get; set; }
    }
}
