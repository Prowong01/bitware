using System;
using System.Collections.Generic;

namespace BuildLah.ThirdParty.Dtos.GetVendorSupplierList
{
    public class VendorSupplierListItem
    {
        public Guid Id { get; set; }
        public string ContactPerson { get; set; }
        public string? Description { get; set; }
        public string PhoneNumber { get; set; } 
        public string CompanyName { get; set; }
        public List<VendorSupplierCategoryItem> Categories { get; set; } = new List<VendorSupplierCategoryItem>();
    }
}