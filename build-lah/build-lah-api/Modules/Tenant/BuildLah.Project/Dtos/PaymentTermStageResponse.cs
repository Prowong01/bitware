using System;

namespace BuildLah.Project.Dtos
{
    public class PaymentTermStageResponse
    {
        public Guid Id { get; set; }
        public int StageNumber { get; set; }
        public string Milestone { get; set; }
        public decimal Percentage { get; set; }
    }
}
