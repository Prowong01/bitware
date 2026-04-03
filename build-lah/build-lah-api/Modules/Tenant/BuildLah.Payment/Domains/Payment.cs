using BuildLah.Data.Core;
using BuildLah.Payment.Models;
using BuildLah.Project.Domains;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Payment.Domains
{
    public class Payment : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public int Stage { get; set; }
        public PaymentMethod PaymentMethod { get; set; }
        public decimal Amount { get; set; }
        public DateTime TransactionDate { get; set; }
        public string? ReceiptNumber { get; set; }
        public string? ReceiptAttachment { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
        public Project.Domains.Project Project { get; set; }
    }
}
