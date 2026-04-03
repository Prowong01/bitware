using BuildLah.Data.Core;
using System;

namespace BuildLah.Project.Domains
{
    /// <summary>
    /// Junction table linking Projects to Users (Project Handlers)
    /// </summary>
    public class ProjectHandler : TenantEntityBase
    {
        /// <summary>
        /// Project ID this handler is assigned to
        /// </summary>
        public Guid ProjectId { get; set; }

        /// <summary>
        /// User ID of the project handler
        /// </summary>
        public Guid UserId { get; set; }

        /// <summary>
        /// Date and time when the handler was assigned
        /// </summary>
        public DateTime CreatedAt { get; set; }

        /// <summary>
        /// Whether this project is pinned by this user
        /// </summary>
        public bool IsPinned { get; set; }

        /// <summary>
        /// Whether this project is favourited by this user
        /// </summary>
        public bool IsFavourite { get; set; }

        // Navigation properties
        /// <summary>
        /// Navigation property to the project
        /// </summary>
        public Project Project { get; set; }

        /// <summary>
        /// Navigation property to the user
        /// </summary>
        public BuildLah.Tenant.Domains.TenantUser User { get; set; }
    }
}

