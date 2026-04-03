using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.ThirdParty.Dtos.ExportVendorSupplier
{
    public class ExportVendorSupplierModel
    {
        public string ContactPerson { get; set; }
        public string? Description { get; set; }
        public string PhoneNumber { get; set; }
        public string CompanyName { get; set; }
        public string CategoryNames { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
    }
}
