using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using BuildLah.Inventory.Domains;
using BuildLah.ThirdParty.Models;

namespace BuildLah.ThirdParty.Dtos.UpdateVendorSupplier
{
    public class UpdateVendorSupplierRequest
    {
        public Guid Id { get; set; }
        public ThirdPartyType Type { get; set; }
        public string ContactPerson { get; set; }
        public string? Description { get; set; }
        public string CountryCode { get; set; }
        public string PhoneNumber { get; set; }
        public string CompanyName { get; set; }
        public string AddressLine1 { get; set; }
        public string AddressLine2 { get; set; }
        public string PostalCode { get; set; }
        public string City { get; set; }
        public string State { get; set; }
        public string Country { get; set; }
        public Bank Bank { get; set; }
        public string AccountNumber { get; set; }
        public string AccountName { get; set; }
        public string Remarks { get; set; }
        public List<Guid> CategoryIds { get; set; } = new List<Guid>();
    }
}