using BuildLah.Data.Core;
using BuildLah.Inventory.Domains;
using System;

namespace BuildLah.Project.Domains
{
    /// <summary>
    /// Stores user-editable vendor quote amounts per project per category
    /// Used for profit margin calculations and budget variance tracking in the Profit Margin Summary
    /// </summary>
    public class ProjectCategoryCostEstimate : TenantEntityBase, IUpdateEntity
    {
        public Guid ProjectId { get; set; }
        public Guid CategoryId { get; set; }

        /// <summary>
        /// User-editable vendor quote received amount for this category in this project
        /// Used to compare against budgeted cost for budget variance tracking
        /// </summary>
        public decimal VendorQuoteReceived { get; set; }

        // Audit fields
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }

        // Navigation properties
        public virtual Project Project { get; set; }
        public virtual Category Category { get; set; }
    }
}
