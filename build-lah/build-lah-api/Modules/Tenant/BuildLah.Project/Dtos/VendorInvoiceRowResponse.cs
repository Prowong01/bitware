using System;

namespace BuildLah.Project.Dtos
{
    public class VendorInvoiceRowResponse
    {
        public Guid Id { get; set; }
        public int RowNumber { get; set; }
        public string ItemName { get; set; }
        public string ItemDescription { get; set; }
        public int Quantity { get; set; }
        public decimal Rate { get; set; }
        public decimal TaxPercentage { get; set; }
        public decimal TaxAmount { get; set; }
        public decimal SubTotal { get; set; }
        public decimal Amount { get; set; }
    }
}
