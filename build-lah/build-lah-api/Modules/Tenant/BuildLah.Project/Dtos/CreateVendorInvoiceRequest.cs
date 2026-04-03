using System;
using System.Collections.Generic;
using BuildLah.Project.Models;
using Microsoft.AspNetCore.Http;

namespace BuildLah.Project.Dtos
{
    public class CreateVendorInvoiceRequest
    {
        public Guid VendorId { get; set; }
        public Guid? CategoryId { get; set; }
        public DateTime DateInvoiced { get; set; }
        public DateTime? DueDate { get; set; }
        public decimal? LumpSumDiscountPercentage { get; set; }
        public decimal? LumpSumDiscountAmount { get; set; }
        public string? Remarks { get; set; }
        public IFormFile InvoiceAttachment { get; set; }
        public bool SaveAsDraft { get; set; }
        public List<VendorInvoiceRowRequest> Rows { get; set; } = new List<VendorInvoiceRowRequest>();
    }
}
