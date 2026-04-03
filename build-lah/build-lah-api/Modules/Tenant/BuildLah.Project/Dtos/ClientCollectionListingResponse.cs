using BuildLah.Project.Models;
using System;

namespace BuildLah.Project.Dtos
{
    public class ClientCollectionListingResponse
    {
        public Guid Id { get; set; }
        public Guid? ProjectId { get; set; }
        public Guid? InvoiceId { get; set; }
        public string InvoiceNumber { get; set; }
        public string ProjectCode { get; set; }
        public string PropertyName { get; set; }
        public string ClientName { get; set; }
        public int Stages { get; set; }
        public PaymentMethod PaymentMethod { get; set; }
        public decimal? AmountInvoiced { get; set; }
        public decimal AmountReceived { get; set; }
        public string TransactionNumber { get; set; }
        public DateTime DateReceived { get; set; }
        public PaymentStageStatus Status { get; set; }
    }
}
