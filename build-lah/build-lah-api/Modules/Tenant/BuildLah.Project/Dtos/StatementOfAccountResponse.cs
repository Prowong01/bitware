using System;
using System.Collections.Generic;
using BuildLah.Project.Models;

namespace BuildLah.Project.Dtos
{
    public class StatementOfAccountResponse
    {
        public Guid ProjectId { get; set; }
        public string ProjectCode { get; set; }
        public string ProjectName { get; set; }

        public decimal TotalContractValue { get; set; }

        public decimal PaymentDue { get; set; }

        public decimal SignedContractValue { get; set; }

        public List<SOAVariationOrder> VariationOrders { get; set; } = new List<SOAVariationOrder>();

        public List<SOAPaymentStage> PaymentStages { get; set; } = new List<SOAPaymentStage>();

        public DateTime GeneratedAt { get; set; }

        // Additional fields for PDF generation

        public string DocumentNumber { get; set; }

        public string ClientName { get; set; }

        public string ClientContact { get; set; }

        public string ClientAddress { get; set; }

        public string ConsultantName { get; set; }

        public string QuotationNumber { get; set; }

        public string CompanyName { get; set; }

        public string CompanyRegistrationNumber { get; set; }

        public string CompanyAddress { get; set; }

        public string CompanyContact { get; set; }
    }

    public class SOAVariationOrder
    {
        public Guid Id { get; set; }

        public string Code { get; set; }

        public string Description { get; set; }

        public decimal Amount { get; set; }

        public DateTime ApprovedDate { get; set; }
    }

    public class SOAPaymentStage
    {
        public int StageNumber { get; set; }

        public string StageName { get; set; }

        public decimal Percentage { get; set; }

        public decimal Amount { get; set; }

        public PaymentStageStatus Status { get; set; }

        public DateTime? PaidDate { get; set; }

        public DateTime? DueDate { get; set; }

        public Guid? InvoiceId { get; set; }

        public string? InvoiceNumber { get; set; }

        public decimal AmountPaid { get; set; }

        public decimal Outstanding { get; set; }
    }
}
