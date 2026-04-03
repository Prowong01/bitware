using BuildLah.Library.Core;
using BuildLah.Project.Models;
using System;

namespace BuildLah.Project.Dtos
{
    public class GetPortfolioVendorPaymentsListingRequest : PagedRequest
    {
        public Guid? ProjectId { get; set; }
        public Guid? VendorId { get; set; }
        public Guid? InvoiceId { get; set; }
        public DateTime? FromDate { get; set; }
        public DateTime? ToDate { get; set; }
        public InvoiceStatus? InvoiceStatus { get; set; }
    }
}
