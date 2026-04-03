using BuildLah.Library.Core;
using System;

namespace BuildLah.Project.Dtos
{
    public class GetClientPaymentsRequest : PagedRequest
    {
        public DateTime? FromDate { get; set; }
        public DateTime? ToDate { get; set; }
    }
}
