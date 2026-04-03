using BuildLah.Project.Models;
using BuildLah.Attachment.Dtos;

namespace BuildLah.Project.Dtos
{
    public class VendorInvoiceResponse
    {
        public Guid Id { get; set; }
        public Guid ProjectId { get; set; }
        public string ProjectCode { get; set; }
        public string ProjectName { get; set; }
        public Guid VendorId { get; set; }
        public string VendorName { get; set; }
        public Guid? CategoryId { get; set; }
        public string? CategoryName { get; set; }
        public string VendorInvoiceNumber { get; set; }
        public DateTime DateInvoiced { get; set; }
        public DateTime? DueDate { get; set; }
        public decimal SubTotal { get; set; }
        public decimal DiscountPercentage { get; set; }
        public decimal DiscountAmount { get; set; }
        public decimal TotalTax { get; set; }
        public decimal TotalAmount { get; set; }
        public decimal PaidAmount { get; set; }
        public decimal OutstandingAmount { get; set; }
        public InvoiceStatus Status { get; set; }
        public Guid? AttachmentId { get; set; }
        public string? Remarks { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }

        // Related data
        public List<VendorInvoiceRowResponse> Rows { get; set; }
        public AttachmentResponse InvoiceAttachment { get; set; }
    }
}
