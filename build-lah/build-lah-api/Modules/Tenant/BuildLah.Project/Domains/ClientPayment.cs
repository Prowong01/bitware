using BuildLah.Data.Core;
using BuildLah.Project.Models;
using System;

namespace BuildLah.Project.Domains
{
    public class ClientPayment : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public Guid ClientInvoiceId { get; set; }
        public string PaymentNumber { get; set; }
        public string ContactName { get; set; }
        public DateTime PaymentDate { get; set; }
        public decimal AmountReceived { get; set; }
        public PaymentMethod PaymentMethod { get; set; }
        public Guid? DepositTo { get; set; } // CompanyBankDetails Id
        public string TransactionNumber { get; set; }
        public string? Remarks { get; set; }
        public bool TaxDeducted { get; set; }
        public decimal CreditApplied { get; set; }
        public Guid? ReceiptAttachmentId { get; set; }
        public string? VoidReason { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }

        // Navigation properties
        public virtual ClientInvoice ClientInvoice { get; set; }
        public virtual Attachment.Domains.Attachment ReceiptAttachment { get; set; }
        public virtual BuildLah.Tenant.Domains.CompanyBankDetails CompanyBankDetails { get; set; }
    }
}
