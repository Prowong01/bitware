using BuildLah.Project.Models;
using System;

namespace BuildLah.Project.Dtos
{
    public class ClientPaymentListingResponse
    {
        public Guid Id { get; set; }
        public Guid ProjectId { get; set; }
        public Guid InvoiceId { get; set; }
        public string ContactName { get; set; }
        public PaymentMethod PaymentMethod { get; set; }
        public decimal AmountReceived { get; set; }
        public DateTime PaymentDate { get; set; }
    }
}
