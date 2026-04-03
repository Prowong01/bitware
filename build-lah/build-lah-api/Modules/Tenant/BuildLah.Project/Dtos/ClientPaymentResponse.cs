using System;
using BuildLah.Attachment.Dtos;
using BuildLah.Project.Models;
using BuildLah.Tenant.Dtos;

namespace BuildLah.Project.Dtos
{
    public class ClientPaymentResponse
    {
        public Guid Id { get; set; }
        public Guid ClientInvoiceId { get; set; }
        public string InvoiceNumber { get; set; }
        public string PaymentNumber { get; set; }
        public string ContactName { get; set; }
        public DateTime PaymentDate { get; set; }
        public decimal AmountReceived { get; set; }
        public PaymentMethod PaymentMethod { get; set; }
        public CompanyBankDetailsResponse CompanyBankDetails { get; set; }
        public string TransactionNumber { get; set; }
        public string? Remarks { get; set; }
        public bool TaxDeducted { get; set; }
        public decimal CreditApplied { get; set; }
        public Guid? ReceiptAttachmentId { get; set; }
        public AttachmentResponse ReceiptAttachment { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
    }
}
