using BuildLah.Project.Models;
using System;

namespace BuildLah.Project.Dtos
{
    public class CreateClientInvoiceRequest
    {
        public int StageNumber { get; set; }

        public decimal AmountInvoiced { get; set; }

        public DateTime DueDate { get; set; }

        public string? Remarks { get; set; }
    }
}
