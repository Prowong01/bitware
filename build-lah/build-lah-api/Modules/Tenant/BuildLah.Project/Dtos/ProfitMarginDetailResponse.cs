using BuildLah.Project.Models;
using System;
using System.Collections.Generic;

namespace BuildLah.Project.Dtos
{
    public class ProfitMarginDetailResponse
    {
        public Guid ProjectId { get; set; }
        public string ProjectCode { get; set; }
        public string ProjectName { get; set; }

        // Top Section Summary Metrics
        public decimal TotalContractValue { get; set; }

        public decimal EstimatedProfit { get; set; }

        public decimal EstimatedProfitMarginPercentage { get; set; }

        public decimal ActualProfit { get; set; }

        public decimal ActualProfitMarginPercentage { get; set; }

        public decimal TotalIncurredCostAcrossAll { get; set; }

        // Category breakdown (table rows)
        public List<CategoryProfitMargin> Categories { get; set; } = new List<CategoryProfitMargin>();
    }

    public class CategoryProfitMargin
    {
        public int RowNumber { get; set; }

        public Guid CategoryId { get; set; }
        public string ScopeOfWork { get; set; }

        public int DisplayOrder { get; set; }

        public decimal QuotationValue { get; set; }

        public decimal BudgetedCost { get; set; }

        public decimal VendorQuoteReceived { get; set; }

        public BudgetStatus BudgetStatus { get; set; }

        public decimal TotalIncurredCost { get; set; }

        public decimal Profit { get; set; }

        public decimal ProfitMarginPercentage { get; set; }
    }
}
