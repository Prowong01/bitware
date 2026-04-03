using BuildLah.Data.Core;
using BuildLah.Inventory.Domains;
using BuildLah.Project.Models;

namespace BuildLah.Project.Domains
{
    /// <summary>
    /// Vendor Invoice - Represents bills/invoices received from vendors/subcontractors for project work
    /// </summary>
    public class VendorInvoice : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public Guid ProjectId { get; set; }
        public Guid VendorId { get; set; }

        /// <summary>
        /// Category/Scope of Works for this invoice (linked to vendor's categories)
        /// </summary>
        public Guid? CategoryId { get; set; }

        /// <summary>
        /// Vendor's invoice number from their system (auto-generated)
        /// </summary>
        public string VendorInvoiceNumber { get; set; }

        /// <summary>
        /// Date on vendor's invoice
        /// </summary>
        public DateTime DateInvoiced { get; set; }

        /// <summary>
        /// Payment due date
        /// </summary>
        public DateTime? DueDate { get; set; }

        /// <summary>
        /// Subtotal from all invoice rows (sum of row subtotals before discount and tax)
        /// </summary>
        public decimal SubTotal { get; set; }

        /// <summary>
        /// Discount percentage applied at invoice level
        /// </summary>
        public decimal DiscountPercentage { get; set; }

        /// <summary>
        /// Discount amount applied at invoice level
        /// </summary>
        public decimal DiscountAmount { get; set; }

        /// <summary>
        /// Total tax from all invoice rows
        /// </summary>
        public decimal TotalTax { get; set; }

        /// <summary>
        /// Total amount including discount and tax (SubTotal - DiscountAmount + TotalTax)
        /// </summary>
        public decimal TotalAmount { get; set; }

        /// <summary>
        /// Total amount already paid to vendor
        /// </summary>
        public decimal PaidAmount { get; set; }

        /// <summary>
        /// Outstanding amount to be paid (TotalAmount - PaidAmount)
        /// </summary>
        public decimal OutstandingAmount { get; set; }

        /// <summary>
        /// Current status (Draft, Issued, PartiallyPaid, FullyPaid, Overdue, Void)
        /// </summary>
        public InvoiceStatus Status { get; set; }

        /// <summary>
        /// Optional attachment reference for vendor invoice document
        /// </summary>
        public Guid? AttachmentId { get; set; }

        /// <summary>
        /// Optional notes/remarks
        /// </summary>
        public string? Remarks { get; set; }

        /// <summary>
        /// Reason for voiding this invoice (only populated when Status is Voided)
        /// </summary>
        public string? VoidReason { get; set; }

        // Soft delete fields
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }

        // Audit fields
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }

        // Navigation properties
        public virtual Project Project { get; set; }
        public virtual ICollection<VendorPayment> Payments { get; set; } = new List<VendorPayment>();
        public virtual ICollection<VendorInvoiceRow> Rows { get; set; } = new List<VendorInvoiceRow>();
        public virtual Category Category { get; set; }
        public virtual Attachment.Domains.Attachment Attachment { get; set; }
    }
}
