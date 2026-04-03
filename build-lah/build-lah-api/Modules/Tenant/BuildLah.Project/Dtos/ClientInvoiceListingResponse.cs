using BuildLah.Project.Models;
using System;

namespace BuildLah.Project.Dtos
{
    public class ClientInvoiceListingResponse
    {
        public Guid Id { get; set; }
        public Guid ProjectId { get; set; }
        public string ProjectCode { get; set; }
        public string PropertyName { get; set; }
        public string ClientName { get; set; }
        public int Stages { get; set; }
        public decimal AmountReceived { get; set; }
        public decimal AmountInvoiced { get; set; }
        public DateTime? DateReceived { get; set; }
        public InvoiceStatus Status { get; set; }
    }
}
