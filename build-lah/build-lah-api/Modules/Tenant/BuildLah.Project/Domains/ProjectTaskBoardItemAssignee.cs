using System;
using BuildLah.Data.Core;
using BuildLah.Tenant.Domains;

namespace BuildLah.Project.Domains
{
    /// <summary>
    /// Junction table for many-to-many relationship between ProjectTaskBoardItem and assignee users
    /// </summary>
    public class ProjectTaskBoardItemAssignee : TenantEntityBase
    {
        /// <summary>
        /// Task board item ID
        /// </summary>
        public Guid ProjectTaskBoardItemId { get; set; }

        /// <summary>
        /// Navigation property to the task board item
        /// </summary>
        public ProjectTaskBoardItem ProjectTaskBoardItem { get; set; }

        /// <summary>
        /// Assignee user ID
        /// </summary>
        public Guid AssigneeUserId { get; set; }

        /// <summary>
        /// Navigation property to the assignee user
        /// </summary>
        public TenantUser AssigneeUser { get; set; }
    }
}

