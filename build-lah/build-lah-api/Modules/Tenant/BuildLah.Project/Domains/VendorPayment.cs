using BuildLah.Data.Core;
using BuildLah.Project.Models;

namespace BuildLah.Project.Domains
{
    /// <summary>
    /// Vendor Payment - Represents payments made to vendors/subcontractors
    /// </summary>
    public class VendorPayment : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public Guid VendorInvoiceId { get; set; }

        /// <summary>
        /// Auto-generated payment reference number (e.g., VPMT-PRJ001-001)
        /// </summary>
        public string PaymentNumber { get; set; }

        /// <summary>
        /// Date when payment was made
        /// </summary>
        public DateTime PaymentDate { get; set; }

        /// <summary>
        /// Payment amount
        /// </summary>
        public decimal AmountPaid { get; set; }

        /// <summary>
        /// Payment method (Cash, BankTransfer, Cheque, etc.)
        /// </summary>
        public PaymentMethod PaymentMethod { get; set; }

        /// <summary>
        /// Bank transaction reference or cheque number
        /// </summary>
        public string TransactionNumber { get; set; }

        /// <summary>
        /// Additional remarks about this payment
        /// </summary>
        public string? Remarks { get; set; }

        /// <summary>
        /// Receipt attachment (image or PDF) for this payment
        /// </summary>
        public Guid? ReceiptAttachmentId { get; set; }

        /// <summary>
        /// Reason for voiding this payment (only populated when payment is voided/deleted)
        /// </summary>
        public string? VoidReason { get; set; }

        // Soft delete fields
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }

        // Audit fields
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }

        // Navigation properties
        public virtual VendorInvoice VendorInvoice { get; set; }
        public virtual BuildLah.Attachment.Domains.Attachment ReceiptAttachment { get; set; }
    }
}
