using System;

namespace BuildLah.Document.Models
{
    public class DefectChecklistFormTemplateModel
    {
        public string ProjectName { get; set; } = string.Empty;
        public DateTime? InspectionDate { get; set; }
        public string InspectionRows { get; set; } = string.Empty;
        public string ConsultantName { get; set; } = string.Empty;
        public DateTime? ConsultantDate { get; set; }
        public string ClientName { get; set; } = string.Empty;
        public DateTime? ClientDate { get; set; }
    }
}
