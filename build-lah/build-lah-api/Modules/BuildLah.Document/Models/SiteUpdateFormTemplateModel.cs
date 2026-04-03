using System;

namespace BuildLah.Document.Models
{
    public class SiteUpdateFormTemplateModel
    {
        public string ProjectName { get; set; } = string.Empty;
        public string ProjectManager { get; set; } = string.Empty;
        public DateTime? ReportDate { get; set; }
        public string ReportNo { get; set; } = string.Empty;
        public string SiteUpdateRows { get; set; } = string.Empty;
        public string CompanyName { get; set; } = string.Empty;
    }
}
