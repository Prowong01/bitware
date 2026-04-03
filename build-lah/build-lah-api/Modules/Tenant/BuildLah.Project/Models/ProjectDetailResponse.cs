using System;
using System.Collections.Generic;

namespace BuildLah.Project.Models
{
    public class ProjectDetailResponse
    {
        public string ProjectCode { get; set; }
        public string ProjectName { get; set; }
        public string Address { get; set; }
        public DateTime StartedAt { get; set; }
        public Guid LeadId { get; set; }
        public Guid QuotationId { get; set; }
        public decimal ProjectProgress { get; set; }
        public string CurrentProgress { get; set; }
        public DateTime? BuildWorksStartedAt { get; set; }
        public DateTime? EstimatedCompletionDate { get; set; }
        public List<ProjectAttachmentSummary> DesignShortcuts { get; set; }
        public List<ProjectHandlerResponse> Handlers { get; set; }
        public decimal TotalContractValue { get; set; }
        public decimal? ClientBudget { get; set; }
        public bool CanCreateInvoice { get; set; }
        public bool CanAddHandoverForm { get; set; }
        public bool CanAddWarrantyForm { get; set; }
        public bool CanAddDefectChecklistForm { get; set; }
        public bool CanAddSiteUpdateForm { get; set; }
        public bool IsHandler { get; set; }
        public List<ProjectConstructionProgressSummary> ConstructionProgress { get; set; }

    }

    public class ProjectAttachmentSummary 
    {
        public Guid AttachmentId { get; set; }
        public string Name { get; set; }
        public string Type { get; set; }
    }

    public class ProjectConstructionProgressSummary
    {
        public ProjectFormType Type { get; set; }
        public DateTime Date { get; set; }
        public string? DocumentName { get; set; }
        public string? DocumentUrl { get; set; }
        public string CreatedBy { get; set; } = string.Empty;
    }
}
