using BuildLah.Data.Core;
using BuildLah.Inventory.Domains;
using BuildLah.ThirdParty.Domains;
using System;

namespace BuildLah.Project.Domains
{
    /// <summary>
    /// Vendor Invoice Row - Represents individual line items in a vendor invoice
    /// Similar to ProjectRow but specific to vendor billing
    /// </summary>
    public class VendorInvoiceRow : TenantEntityBase
    {
        public Guid VendorInvoiceId { get; set; }
        public Guid VendorSupplierId { get; set; }
        public int RowNumber { get; set; }  // For ordering/display

        // Item Information
        public string ItemName { get; set; }
        public string ItemDescription { get; set; }

        // Quantities and Pricing
        public int Quantity { get; set; }
        public decimal Rate { get; set; }  // Unit price from vendor

        // Tax
        public decimal TaxPercentage { get; set; }
        public decimal TaxAmount { get; set; }

        // Amounts
        public decimal SubTotal { get; set; }  // Quantity * Rate
        public decimal Amount { get; set; }  // SubTotal + TaxAmount

        // Navigation properties
        public virtual VendorInvoice VendorInvoice { get; set; }
        public virtual VendorSupplier VendorSupplier { get; set; }
    }
}
