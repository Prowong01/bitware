using System;

namespace BuildLah.Project.Dtos
{
    // TEMPORARY: For testing only - remove after testing
    public class ConvertQuotationToProjectResponse
    {
        public Guid ProjectId { get; set; }
        public string ProjectCode { get; set; }
        public int ProjectNumber { get; set; }
        public Guid QuotationId { get; set; }
        public string QuotationCode { get; set; }
        public decimal Amount { get; set; }
        public string PropertyName { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
