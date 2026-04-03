using BuildLah.Project.Models;
using System;

namespace BuildLah.Project.Dtos
{
    public class PortfolioVendorPaymentListingResponse
    {
        public Guid Id { get; set; }
        public Guid ProjectId { get; set; }
        public Guid InvoiceId { get; set; }
        public string InvoiceNumber { get; set; }
        public decimal AmountInvoiced { get; set; }
        public decimal AmountPaid { get; set; }
        public InvoiceStatus Status { get; set; }
        public string VendorName { get; set; }
        public string ProjectCode { get; set; }
        public string PropertyName { get; set; }
        public DateTime PaymentDate { get; set; }
    }
}
