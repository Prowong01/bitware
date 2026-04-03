using BuildLah.Library.Core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Project.Models
{
    public class ProjectListingRequest : PagedRequest
    {
        public ProjectStatus? ProjectStatus { get; set; }
        //public PaymentStatus PaymentStatus { get; set; }
        public DateTime? ProjectCloseStartDate { get; set; }
        public DateTime? ProjectCloseEndDate { get; set; }
        public decimal? ContractStartValue { get; set; }
        public decimal? ContractEndValue { get; set; }
        public Guid? VendorId { get; set;  }
    }
}
