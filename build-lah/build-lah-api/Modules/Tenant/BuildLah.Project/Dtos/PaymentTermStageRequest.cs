namespace BuildLah.Project.Dtos
{
    public class PaymentTermStageRequest
    {
        public int StageNumber { get; set; }
        public string Milestone { get; set; }
        public decimal Percentage { get; set; }
    }
}
