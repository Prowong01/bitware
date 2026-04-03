using BuildLah.Data.Core;
using System;

namespace BuildLah.Tenant.Domains
{
    /// <summary>
    /// Company profile settings for tenant
    /// </summary>
    public class CompanyProfile : TenantEntityBase, IUpdateEntity
    {
        /// <summary>
        /// Company logo attachment ID
        /// </summary>
        public Guid? LogoAttachmentId { get; set; }

        /// <summary>
        /// Company name
        /// </summary>
        public string CompanyName { get; set; }

        /// <summary>
        /// Company registration number
        /// </summary>
        public string CompanyRegistrationNumber { get; set; }

        /// <summary>
        /// Company email address
        /// </summary>
        public string EmailAddress { get; set; }

        /// <summary>
        /// Company contact number
        /// </summary>
        public string ContactNumber { get; set; }

        /// <summary>
        /// Company address
        /// </summary>
        public string CompanyAddress { get; set; }

        /// <summary>
        /// Currency (e.g., "MYR", "USD")
        /// </summary>
        public string Currency { get; set; }

        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }

        // Navigation property
        public virtual BuildLah.Attachment.Domains.Attachment LogoAttachment { get; set; }
    }
}
