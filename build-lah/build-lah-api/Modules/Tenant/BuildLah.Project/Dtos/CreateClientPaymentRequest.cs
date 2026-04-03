using BuildLah.Project.Models;
using Microsoft.AspNetCore.Http;
using System;

namespace BuildLah.Project.Dtos
{
    public class CreateClientPaymentRequest
    {
        public string ContactName { get; set; }
        public decimal AmountReceived { get; set; }
        public DateTime PaymentDate { get; set; }
        public PaymentMethod PaymentMethod { get; set; }
        public Guid? DepositTo { get; set; } // CompanyBankDetails Id
        public string TransactionNumber { get; set; }
        public string? Remarks { get; set; }
        public bool TaxDeducted { get; set; }
        public IFormFile PaymentAttachment { get; set; }
    }
}
