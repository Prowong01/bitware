using System;
using BuildLah.Library.Core;

namespace BuildLah.Project.Dtos
{
    public class GetVendorPaymentsRequest : PagedRequest
    {
        public Guid? VendorId { get; set; }
        public DateTime? FromDate { get; set; }
        public DateTime? ToDate { get; set; }
    }
}
