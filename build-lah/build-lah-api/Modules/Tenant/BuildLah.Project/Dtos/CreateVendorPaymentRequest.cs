using System;
using BuildLah.Project.Models;
using Microsoft.AspNetCore.Http;

namespace BuildLah.Project.Dtos
{
    public class CreateVendorPaymentRequest
    {
        public DateTime PaymentDate { get; set; }
        public decimal AmountPaid { get; set; }
        public PaymentMethod PaymentMethod { get; set; }
        public string TransactionNumber { get; set; }
        public string? Remarks { get; set; }
        public IFormFile PaymentAttachment { get; set; }
    }
}
