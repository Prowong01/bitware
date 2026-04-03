using System;

namespace BuildLah.Document.Models
{
    public class HandoverFormTemplateModel
    {
        public string CompanyName { get; set; } = string.Empty;
        public string RegisterNo { get; set; } = string.Empty;
        public string CompanyAddress { get; set; } = string.Empty;
        public string LogoUrl { get; set; } = string.Empty;
        public string ClientName { get; set; } = string.Empty;
        public string ContactName { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public DateTime? Date { get; set; }
        public string ProjectCode { get; set; } = string.Empty;
        public string Consultant { get; set; } = string.Empty;
        public int RequiredWorkingDays { get; set; }
    }
}
