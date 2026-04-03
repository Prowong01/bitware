using System;

namespace BuildLah.Project.Dtos
{
    public class VendorInvoiceRowRequest
    {
        public int RowNumber { get; set; }
        public string ItemName { get; set; }
        public string ItemDescription { get; set; }
        public int Quantity { get; set; }
        public decimal Rate { get; set; }
        public decimal TaxPercentage { get; set; }
        public decimal RowAmount { get; set; }
    }
}
