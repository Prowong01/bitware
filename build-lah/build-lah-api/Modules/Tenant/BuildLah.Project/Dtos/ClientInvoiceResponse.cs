using System;
using System.Collections.Generic;
using BuildLah.Project.Models;

namespace BuildLah.Project.Dtos
{
    public class ClientInvoiceResponse
    {
        public Guid Id { get; set; }
        public Guid ProjectId { get; set; }
        public string ProjectName { get; set; }
        public string ProjectTitle { get; set; }
        public string ClientName { get; set; }
        public Guid QuotationId { get; set; }
        public string QuotationNumber { get; set; }
        public string InvoiceNumber { get; set; }
        public InvoiceStatus Status { get; set; }
        public DateTime? IssuedDate { get; set; }
        public DateTime? DueDate { get; set; }
        public decimal AmountInvoiced { get; set; }
        public decimal AmountReceived { get; set; }
        public decimal OutstandingAmount { get; set; }
        public string? Remarks { get; set; }
        public string? VoidReason { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }

        // Computed properties
        public bool IsOverdue => DueDate.HasValue && DueDate.Value.Date < DateTime.UtcNow.Date && Status != InvoiceStatus.FullyPaid && Status != InvoiceStatus.Voided;
        public decimal PaymentPercentage => AmountInvoiced > 0 ? (AmountReceived / AmountInvoiced * 100) : 0;
        public int DaysOverdue => IsOverdue ? (DateTime.UtcNow.Date - DueDate.Value.Date).Days : 0;

        // Related data
        public PaymentTermStageResponse PaymentTermStage { get; set; }
    }
}
