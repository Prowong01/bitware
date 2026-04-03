using BuildLah.AzureDatabaseService.Domains;
using BuildLah.Data.Core;
using BuildLah.Product.Domains;
using BuildLah.Subscription.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Subscription.Domains
{
    public class Subscription : MasterEntityBase, IUpdateEntity, IMasterDeleteEntity
    {
        public string CompanyName { get; set; }
        public string TenantId { get; set; }
        public string AdminName { get; set; }
        public string Email { get; set; }
        public int AdminCount { get; set; }
        public int UserCount { get; set; }
        public decimal MonthlyAmount { get; set; }
        public string? IPay88Id { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
        public DateTime? SubscriptionEndDate { get; set; } // Optional: End date for the subscription
        public SubscriptionStatus SubscriptionStatus { get; set; }
        public PoolDatabase? PoolDatabase { get; set; }
        public ProductCurrency Product { get; set; }
    }
}
