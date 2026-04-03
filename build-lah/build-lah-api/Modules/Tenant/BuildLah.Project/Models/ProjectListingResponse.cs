using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Project.Models
{
    public class ProjectListingResponse
    {
        public Guid Id { get; set; }
        public bool IsPinned { get; set; }
        public bool IsFavourite { get; set; }
        public bool IsHandler { get; set; }
        public string ProjectCode { get; set; }
        public string ProjectName { get; set; }
        public string ClientName { get; set; }
        public decimal ProjectProgress { get; set; }
        public string CurrentProgress { get; set; }
        public decimal Amount { get; set; }
        public ProjectStatus ProjectStatus { get; set; }
        public DateTime ProjectCloseDate { get; set; }
        public bool CanCreateInvoice { get; set; }
        public bool CanCreatePayment { get; set; }
    }
}
