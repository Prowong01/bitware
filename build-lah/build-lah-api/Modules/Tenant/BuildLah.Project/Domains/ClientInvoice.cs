using BuildLah.Data.Core;
using BuildLah.Project.Models;
using System;
using System.Collections.Generic;

namespace BuildLah.Project.Domains
{
    public class ClientInvoice : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public Guid ProjectId { get; set; }
        public Guid ProjectPaymentTermStageId { get; set; }
        public string InvoiceNumber { get; set; }
        public InvoiceStatus Status { get; set; }
        public DateTime? IssuedDate { get; set; }
        public DateTime? DueDate { get; set; }
        public decimal AmountInvoiced { get; set; }
        public decimal AmountReceived { get; set; }
        public decimal OutstandingAmount { get; set; }
        public string Remarks { get; set; }
        public string? VoidReason { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }

        // Navigation properties
        public virtual Project Project { get; set; }
        public virtual ProjectPaymentTermStage ProjectPaymentTermStage { get; set; }
        public virtual ICollection<ClientPayment> Payments { get; set; } = new List<ClientPayment>();
    }
}
