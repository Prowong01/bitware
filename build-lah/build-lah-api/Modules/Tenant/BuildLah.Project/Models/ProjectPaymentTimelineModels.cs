using System;
using System.Collections.Generic;
using BuildLah.Library.Core;

namespace BuildLah.Project.Models
{
    public class ProjectPaymentTimelineListingRequest : PagedRequest
    {
        public Guid ProjectId { get; set; }
        public ProjectPaymentTimelineStatus? Status { get; set; }
    }

    public class AddProjectPaymentTimelineModel
    {
        public Guid ProjectId { get; set; }
        public Guid ProjectPaymentTermStageId { get; set; }
        public string Description { get; set; } = string.Empty;
        public DateTime? DueDate { get; set; }
        public ProjectPaymentTimelineStatus Status { get; set; }
        public string Remark { get; set; } = string.Empty;
    }

    public class ProjectPaymentTimelineResponse
    {
        public Guid Id { get; set; }
        public Guid ProjectId { get; set; }
        public Guid ProjectPaymentTermStageId { get; set; }
        public int StageNumber { get; set; } // From ProjectPaymentTermStage
        public string StageMilestone { get; set; } = string.Empty; // From ProjectPaymentTermStage
        public decimal StagePercentage { get; set; } // From ProjectPaymentTermStage
        public string Description { get; set; } = string.Empty;
        public DateTime? DueDate { get; set; }
        public ProjectPaymentTimelineStatus Status { get; set; }
        public string Remark { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
    }
}

