using BuildLah.Library.Core;
using BuildLah.Project.Models;
using System;

namespace BuildLah.Project.Dtos
{
    public class GetVarianceOrdersRequest : PagedRequest
    {
        public VarianceStatus? Status { get; set; }
    }
}
