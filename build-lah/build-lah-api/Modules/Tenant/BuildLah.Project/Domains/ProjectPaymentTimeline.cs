using BuildLah.Data.Core;
using BuildLah.Project.Models;
using System;

namespace BuildLah.Project.Domains
{
    public class ProjectPaymentTimeline : TenantEntityBase, IUpdateEntity
    {
        public Guid ProjectId { get; set; }
        public Guid ProjectPaymentTermStageId { get; set; }
        public string Description { get; set; }
        public DateTime? DueDate { get; set; } // Nullable: NULL = stage not reached, NOT NULL = stage reached
        public ProjectPaymentTimelineStatus Status { get; set; }
        public string Remark { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }

        // Navigation properties
        public Project Project { get; set; }
        public ProjectPaymentTermStage ProjectPaymentTermStage { get; set; }
    }
}

