using System;

namespace BuildLah.Project.Dtos
{
    public class NextInvoiceStageResponse
    {
        public bool HasNextStage { get; set; }

        public int? StageNumber { get; set; }

        public string Milestone { get; set; }

        public decimal StagePercentage { get; set; }

        public decimal TotalStageAmount { get; set; }

        public decimal TotalInvoicedAmount { get; set; }

        public decimal TotalPaidAmount { get; set; }

        public decimal OutstandingAmount { get; set; }

        public decimal SuggestedInvoiceAmount { get; set; }

        public bool IsFirstInvoiceForStage { get; set; }

        public int ExistingInvoiceCount { get; set; }
    }
}
