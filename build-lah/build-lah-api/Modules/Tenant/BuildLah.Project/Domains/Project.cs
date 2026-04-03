using BuildLah.Data.Core;
using BuildLah.Project.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Project.Domains
{
    public class Project : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public int ProjectNumber { get; set; }
        public string ProjectCode { get; set; }
        public string ProjectName { get; set; }
        public string ClientName { get; set; }
        public decimal ProjectProgress { get; set; }
        public string CurrentProgress { get; set; }
        public string PublicUrl { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
        public Guid QuotationId { get; set; }
        public Guid LeadId { get; set; }  // Foreign key for Lead navigation property (required)
        public decimal Amount { get; set; }
        public decimal OriginalAmount { get; set; }  // Immutable amount from quotation (never changes)
        public ProjectStatus Status { get; set; }
        public DateTime? StartedAt { get; set; }
        public DateTime? CompletedAt { get; set; }
        public DateTime? BuildWorksStartedAt { get; set; }
        public DateTime? EstimatedCompletionDate { get; set; }

        // Navigation properties
        public virtual ICollection<ProjectVariance> Variances { get; set; } = new List<ProjectVariance>();
        public virtual Lead.Domains.Lead Lead { get; set; }

        // Navigation properties
        public ProjectQuotation Quotation { get; set; }
        public ICollection<ProjectTimeline> ProjectTimelines { get; set; }
        public ICollection<ProjectComment> ProjectComments { get; set; } = new List<ProjectComment>();
        public ICollection<ProjectTaskBoard> ProjectTaskBoards { get; set; } = new List<ProjectTaskBoard>();
        public ICollection<ProjectHandler> ProjectHandlers { get; set; } = new List<ProjectHandler>();
        public ICollection<ProjectPaymentTimeline> ProjectPaymentTimelines { get; set; } = new List<ProjectPaymentTimeline>();
        public virtual ProjectPaymentTerm ProjectPaymentTerm { get; set; }
        public HandoverForm? HandoverForm { get; set; }
        public WarrantyForm? WarrantyForm { get; set; }
        public DefectChecklistForm? DefectChecklistForm { get; set; }
        public decimal CreditBalance { get; set; }
    }
}
