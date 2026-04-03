using BuildLah.Data.Core;
using System;

namespace BuildLah.Project.Domains
{
    /// <summary>
    /// Defect checklist form associated with a project
    /// </summary>
    public class DefectChecklistForm : TenantEntityBase
    {
        /// <summary>
        /// Project ID this defect checklist form belongs to (1-to-1 relationship)
        /// </summary>
        public Guid ProjectId { get; set; }

        /// <summary>
        /// Project name at the time of form creation
        /// </summary>
        public string ProjectName { get; set; }

        /// <summary>
        /// Checklist JSON string
        /// </summary>
        public string Checklist { get; set; }

        /// <summary>
        /// Date when the defect checklist form was created
        /// </summary>
        public DateTime CreatedAt { get; set; }

        /// <summary>
        /// User ID who created the defect checklist form
        /// </summary>
        public Guid CreatedBy { get; set; }

        /// <summary>
        /// Document attachment ID
        /// </summary>
        public Guid? DocumentAttachmentId { get; set; }

        /// <summary>
        /// Form status (Draft or Submitted)
        /// </summary>
        public Models.FormStatus Status { get; set; }

        /// <summary>
        /// Navigation property to the project
        /// </summary>
        public Project Project { get; set; }
    }
}
