using System.Collections.Generic;

namespace BuildLah.Project.Dtos
{
    public class CreatePaymentTermRequest
    {
        public string Name { get; set; }
        public bool IsDefault { get; set; }
        public List<PaymentTermStageRequest> Stages { get; set; }
    }
}
