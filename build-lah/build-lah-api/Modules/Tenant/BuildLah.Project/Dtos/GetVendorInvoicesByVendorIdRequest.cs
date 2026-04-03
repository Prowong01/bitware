using System;
using BuildLah.Library.Core;
using BuildLah.Project.Models;

namespace BuildLah.Project.Dtos
{
    public class GetVendorInvoicesByVendorIdRequest : PagedRequest
    {
        public Guid VendorId { get; set; }
        public Guid? ProjectId { get; set; }
        public InvoiceStatus? Status { get; set; }
        public bool? IsOverdue { get; set; }
        public DateTime? FromDate { get; set; }
        public DateTime? ToDate { get; set; }
    }
}
