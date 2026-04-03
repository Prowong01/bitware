using BuildLah.Data.Core;
using BuildLah.Project.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Project.Domains
{
    public class ProjectVariance : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public Guid ProjectId { get; set; }
        public int VarianceNumber { get; set; }
        public string VarianceCode { get; set; }
        public string Description { get; set; }
        public string? Remarks { get; set; }
        public decimal TotalAmount { get; set; }
        public decimal? DiscountPercentage { get; set; }
        public decimal? DiscountAmount { get; set; }
        public Guid CreatedBy { get; set; }
        public VarianceStatus Status { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public DateTime? SubmittedDate { get; set; }
        public DateTime? ApprovedDate { get; set; }
        public DateTime? RejectedDate { get; set; }
        public string? RejectionReason { get; set; }
        public Guid? VoidedBy { get; set; }
        public DateTime? VoidedDate { get; set; }
        public string? VoidReason { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
        public bool ShowDiscountColumn { get; set; } = true;
        public bool ShowTaxColumn { get; set; } = true;

        // Navigation properties
        public virtual Project Project { get; set; }
        public ICollection<ProjectRow> Rows { get; set; } = new List<ProjectRow>();
    }
}
