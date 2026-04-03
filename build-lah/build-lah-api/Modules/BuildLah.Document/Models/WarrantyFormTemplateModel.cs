using System;

namespace BuildLah.Document.Models
{
    public class WarrantyFormTemplateModel
    {
        public string CompanyName { get; set; } = string.Empty;
        public string RegisterNo { get; set; } = string.Empty;
        public string Line1 { get; set; } = string.Empty;
        public string Line2 { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string Postcode { get; set; } = string.Empty;
        public string State { get; set; } = string.Empty;
        public string LogoUrl { get; set; } = string.Empty;
        public string ClientName { get; set; } = string.Empty;
        public string ContactName { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public DateTime? Date { get; set; }
        public string ProjectCode { get; set; } = string.Empty;
        public string Consultant { get; set; } = string.Empty;
        public DateTime? HandoverDate { get; set; }
        public DateTime? WarrantyEndDate { get; set; }
    }
}
