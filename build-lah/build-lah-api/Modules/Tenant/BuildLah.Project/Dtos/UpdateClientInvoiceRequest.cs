using System;

namespace BuildLah.Project.Dtos
{
    public class UpdateClientInvoiceRequest
    {
        public decimal AmountInvoiced { get; set; }
        public DateTime? DueDate { get; set; }
        public string? Remarks { get; set; }
    }
}
