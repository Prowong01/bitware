using System;
using System.Collections.Generic;

namespace BuildLah.Project.Dtos
{
    public class PortfolioDashboardResponse
    {
        public decimal TotalContractValue { get; set; }

        public int ActiveProjectsCount { get; set; }

        public decimal TotalPaymentReceived { get; set; }

        public decimal TotalNextPayment { get; set; }

        public decimal TotalPaymentNotDue { get; set; }

        public decimal PaymentReceivedPercentage { get; set; }

        public decimal NextPaymentPercentage { get; set; }

        public decimal PaymentNotDuePercentage { get; set; }

        public List<PortfolioProjectSummary> Projects { get; set; } = new List<PortfolioProjectSummary>();
    }

    public class PortfolioProjectSummary
    {
        public Guid ProjectId { get; set; }
        public string ProjectCode { get; set; }
        public string ProjectName { get; set; }

        public decimal TotalContractValue { get; set; }

        public decimal PaymentReceived { get; set; }

        public decimal NextPayment { get; set; }

        public decimal PaymentNotDue { get; set; }

        public decimal PaymentReceivedPercentage { get; set; }

        public decimal NextPaymentPercentage { get; set; }

        public decimal PaymentNotDuePercentage { get; set; }

        public decimal OutstandingAmount { get; set; }
    }
}
