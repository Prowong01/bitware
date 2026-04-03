using System;

namespace BuildLah.Tenant.Dtos
{
    public class DocumentPrefixSettingsResponse
    {
        public Guid Id { get; set; }
        public string ProjectPrefix { get; set; }
        public string QuotationPrefix { get; set; }
        public string VarianceOrderPrefix { get; set; }
        public string ClientInvoicePrefix { get; set; }
        public string ClientPaymentPrefix { get; set; }
        public string VendorInvoicePrefix { get; set; }
        public string VendorPaymentPrefix { get; set; }
    }
}
