using BuildLah.Data.Core;
using BuildLah.Project.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Project.Domains
{
    public class ProjectQuotation : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public int QuotationNumber { get; set; }
        public int RevisionNumber { get; set; }
        public string QuotationCode { get; set; }
        public bool IsConfirmed { get; set; }
        public Guid LeadId { get; set; }
        public QuotationStatus Status { get; set; }
        public Guid CreatedBy { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
        public decimal? DiscountPercentage { get; set; }
        public decimal? DiscountAmount { get; set; }
        public decimal? TotalAmount { get; set; }
        public string? Remarks { get; set; }
        public string? DeliveryOrderRemarks { get; set; }
        public Guid? PaymentTermId { get; set; }
        public bool ShowDiscountColumn { get; set; } = true;
        public bool ShowTaxColumn { get; set; } = true;
        public ICollection<ProjectRow> Rows { get; set; } = new List<ProjectRow>();
        
        // Navigation properties
        public Lead.Domains.Lead Lead { get; set; }
    }
}
