using BuildLah.Project.Models;
using System;

namespace BuildLah.Project.Dtos
{
    public class VendorPaymentListingResponse
    {
        public Guid Id { get; set; }
        public Guid ProjectId { get; set; }
        public Guid InvoiceId { get; set; }
        public PaymentMethod PaymentMethod { get; set; }
        public decimal AmountPaid { get; set; }
        public DateTime PaymentDate { get; set; }
        public string PaymentCode { get; set; }
    }
}
