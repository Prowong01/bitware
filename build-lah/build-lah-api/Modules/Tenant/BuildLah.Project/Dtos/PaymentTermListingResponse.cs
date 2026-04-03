using System;

namespace BuildLah.Project.Dtos
{
    public class PaymentTermListingResponse
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public bool IsDefault { get; set; }
        public int StageCount { get; set; }
        public string StagesSummary { get; set; }  // e.g., "30% | 30% | 35% | 5%"
        public DateTime CreatedAt { get; set; }
        public bool CanDelete { get; set; }
        public int ActiveProjectCount { get; set; }
    }
}
