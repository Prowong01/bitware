using BuildLah.Data.Core;
using BuildLah.Subscription.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Subscription.Domains
{
    public class Billing : MasterEntityBase, IUpdateEntity, IMasterDeleteEntity
    {
        public decimal Amount { get; set; }
        public DateTime TransactionDate { get; set; }
        public BillingStatus Status { get; set; }
        public string? InvoiceNumber { get; set; }
        public string? InvoiceUrl { get; set; }
        public Subscription Subscription { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}
