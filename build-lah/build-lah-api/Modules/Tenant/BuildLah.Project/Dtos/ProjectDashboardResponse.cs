using System;
using System.Collections.Generic;
using BuildLah.Project.Models;

namespace BuildLah.Project.Dtos
{
    public class ProjectDashboardResponse
    {
        public Guid ProjectId { get; set; }
        public string ProjectCode { get; set; }
        public string ProjectName { get; set; }
        public string ClientName { get; set; }
        public string QuotationNumber { get; set; }
        public string PersonInCharge { get; set; }
        public DateTime? WonDealDate { get; set; }

        // Project Value section
        public ProjectValueInfo ProjectValue { get; set; } = new ProjectValueInfo();

        // Project Collection section
        public ProjectCollectionInfo ProjectCollection { get; set; } = new ProjectCollectionInfo();

        // Project Cashflow section
        public ProjectCashflowInfo ProjectCashflow { get; set; } = new ProjectCashflowInfo();

        // Profit Margin section
        public ProjectProfitMarginInfo ProfitMargin { get; set; } = new ProjectProfitMarginInfo();
    }

    public class ProjectValueInfo
    {
        public decimal SignedContractValue { get; set; }
        public List<VarianceOrderSummary> VarianceOrders { get; set; } = new List<VarianceOrderSummary>();
        public decimal TotalContractValue { get; set; }
    }

    public class VarianceOrderSummary
    {
        public Guid VarianceOrderId { get; set; }
        public string VarianceCode { get; set; }
        public VarianceStatus Status { get; set; }
        public decimal Amount { get; set; }
    }

    public class ProjectCollectionInfo
    {
        public decimal TotalContractValue { get; set; }
        public decimal PaymentDue { get; set; }  // Sum of outstanding amounts from unpaid invoices
        public List<PaymentStageProgress> PaymentStages { get; set; } = new List<PaymentStageProgress>();
    }

    public class PaymentStageProgress
    {
        // Association with ProjectPaymentTermStage
        public Guid PaymentTermStageId { get; set; }
        public int StageNumber { get; set; }
        public string Milestone { get; set; }
        public decimal Percentage { get; set; }
        public decimal Amount { get; set; }

        // List of invoices for this stage (can be multiple)
        public List<StageInvoiceInfo> Invoices { get; set; } = new List<StageInvoiceInfo>();

        // Payment status
        public PaymentStageStatus Status { get; set; }
        public decimal InvoiceAmount { get; set; }

        // Payment categorization (based on DueDate in timeline)
        public decimal PaymentReceived { get; set; }   // Amount already paid
        public decimal PaymentDue { get; set; }        // Outstanding amount if DueDate is set
        public decimal PaymentNotDue { get; set; }     // Full stage amount if DueDate is null
    }

    public class StageInvoiceInfo
    {
        public Guid InvoiceId { get; set; }
        public string InvoiceNumber { get; set; }
        public InvoiceStatus Status { get; set; }
        public decimal AmountInvoiced { get; set; }
        public decimal AmountReceived { get; set; }
        public decimal OutstandingAmount { get; set; }
    }

    public class ProjectCashflowInfo
    {
        public decimal CashflowAmount { get; set; }
        public decimal CashflowPercentage { get; set; }
        public decimal TotalPaidToContractors { get; set; }
        public decimal TotalReceivedFromClient { get; set; }
    }

    public class ProjectProfitMarginInfo
    {
        public decimal ProjectValue { get; set; }
        public decimal ProjectCosting { get; set; }
        public decimal ProjectProfitMargin { get; set; }
        public decimal ProjectProfitMarginPercentage { get; set; }
    }
}
