using System;
using System.Collections.Generic;

namespace BuildLah.Project.Dtos
{
    public class PaymentTermResponse
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public bool IsDefault { get; set; }
        public int StageCount { get; set; }
        public List<PaymentTermStageResponse> Stages { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
    }
}
