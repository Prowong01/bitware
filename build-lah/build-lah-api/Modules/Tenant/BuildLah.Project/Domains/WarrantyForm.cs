using BuildLah.Data.Core;
using System;

namespace BuildLah.Project.Domains
{
    /// <summary>
    /// Warranty form associated with a project
    /// </summary>
    public class WarrantyForm : TenantEntityBase
    {
        /// <summary>
        /// Project ID this warranty form belongs to (1-to-1 relationship)
        /// </summary>
        public Guid ProjectId { get; set; }

        /// <summary>
        /// Client name
        /// </summary>
        public string ClientName { get; set; }

        /// <summary>
        /// Contact name
        /// </summary>
        public string ContactName { get; set; }

        /// <summary>
        /// Contact address
        /// </summary>
        public string ContactAddress { get; set; }

        /// <summary>
        /// Date when the warranty form was created
        /// </summary>
        public DateTime CreatedAt { get; set; }

        /// <summary>
        /// Project code/number
        /// </summary>
        public string ProjectCode { get; set; }

        /// <summary>
        /// Consultant user ID
        /// </summary>
        public Guid ConsultantUserId { get; set; }

        /// <summary>
        /// Required working days
        /// </summary>
        public int RequiredWorkingDays { get; set; }

        /// <summary>
        /// Date of handover
        /// </summary>
        public DateTime DateOfHandover { get; set; }

        /// <summary>
        /// Warranty valid until date
        /// </summary>
        public DateTime WarrantyValidUntilDate { get; set; }

        /// <summary>
        /// User ID who created the warranty form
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
        /// <summary>
        /// Navigation property to the project
        /// </summary>
        public Project Project { get; set; }

        /// <summary>
        /// Navigation property to the consultant user
        /// </summary>
        public BuildLah.Tenant.Domains.TenantUser ConsultantUser { get; set; }
    }
}

