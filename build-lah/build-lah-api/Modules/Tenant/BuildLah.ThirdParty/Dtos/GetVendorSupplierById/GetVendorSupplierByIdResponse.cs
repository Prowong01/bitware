using System;
using System.Collections.Generic;
using BuildLah.Inventory.Domains;
using BuildLah.ThirdParty.Models;

namespace BuildLah.ThirdParty.Dtos.GetVendorSupplierById
{
    public class GetVendorSupplierByIdResponse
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
        public string FullAddress { get; set; } // Concatenated address
        public Bank Bank { get; set; }
        public string AccountNumber { get; set; }
        public string AccountName { get; set; }
        public string Remarks { get; set; }
        public List<Category> Categories { get; set; } = new List<Category>();
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public string LastUpdated { get; set; } // Formatted last updated text
    }
}