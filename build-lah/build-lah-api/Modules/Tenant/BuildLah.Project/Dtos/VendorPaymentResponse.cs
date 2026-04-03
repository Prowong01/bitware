using System;
using BuildLah.Attachment.Dtos;
using BuildLah.Project.Models;

namespace BuildLah.Project.Dtos
{
    public class VendorPaymentResponse
    {
        public Guid Id { get; set; }
        public Guid VendorInvoiceId { get; set; }
        public string InvoiceNumber { get; set; }
        public string PaymentNumber { get; set; }
        public DateTime PaymentDate { get; set; }
        public decimal AmountPaid { get; set; }
        public PaymentMethod PaymentMethod { get; set; }
        public string TransactionNumber { get; set; }
        public string? Remarks { get; set; }
        public AttachmentResponse ReceiptAttachment { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
    }
}
