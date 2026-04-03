using BuildLah.Data.Core;
using System;

namespace BuildLah.Project.Domains
{
    /// <summary>
    /// Site update form capturing project updates as JSON
    /// </summary>
    public class SiteUpdateForm : TenantEntityBase
    {
        /// <summary>
        /// Project this update belongs to
        /// </summary>
        public Guid ProjectId { get; set; }

        /// <summary>
        /// Project manager responsible for the update
        /// </summary>
        public Guid ProjectManagerId { get; set; }

        /// <summary>
        /// JSON string representing a list of items, each with pictures list and remarks string
        /// </summary>
        public string Updates { get; set; } = string.Empty;

        /// <summary>
        /// Date when the site update form was created
        /// </summary>
        public DateTime CreatedAt { get; set; }

        /// <summary>
        /// User ID who created the site update form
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

        // Navigation properties
        public Project Project { get; set; }
        public BuildLah.Tenant.Domains.TenantUser ProjectManager { get; set; }
    }
}

