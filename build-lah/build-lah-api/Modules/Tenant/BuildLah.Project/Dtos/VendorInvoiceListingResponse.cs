using BuildLah.Project.Models;
using System;

namespace BuildLah.Project.Dtos
{
    public class VendorInvoiceListingResponse
    {
        public Guid Id { get; set; }
        public Guid ProjectId { get; set; }
        public string ProjectCode { get; set; }
        public string PropertyName { get; set; }
        public string VendorName { get; set; }
        public decimal AmountInvoiced { get; set; }
        public decimal AmountPaid { get; set; }
        public DateTime DateInvoiced { get; set; }
        public InvoiceStatus Status { get; set; }
    }
}
