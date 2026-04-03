using BuildLah.Data.Core;
using System;

namespace BuildLah.Tenant.Domains
{
    /// <summary>
    /// Configurable document prefix settings for tenant
    /// </summary>
    public class DocumentPrefixSettings : TenantEntityBase, IUpdateEntity
    {
        /// <summary>
        /// Project prefix (default: "P")
        /// </summary>
        public string ProjectPrefix { get; set; }

        /// <summary>
        /// Quotation prefix (default: "Q")
        /// </summary>
        public string QuotationPrefix { get; set; }

        /// <summary>
        /// Variance Order prefix (default: "VO")
        /// </summary>
        public string VarianceOrderPrefix { get; set; }

        /// <summary>
        /// Client Invoice prefix (default: "INV")
        /// </summary>
        public string ClientInvoicePrefix { get; set; }

        /// <summary>
        /// Client Payment prefix (default: "PMT")
        /// </summary>
        public string ClientPaymentPrefix { get; set; }

        /// <summary>
        /// Vendor Invoice prefix (default: "VINV")
        /// </summary>
        public string VendorInvoicePrefix { get; set; }

        /// <summary>
        /// Vendor Payment prefix (default: "VPMT")
        /// </summary>
        public string VendorPaymentPrefix { get; set; }

        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
    }
}
