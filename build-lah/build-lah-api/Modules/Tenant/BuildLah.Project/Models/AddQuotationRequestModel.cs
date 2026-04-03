using BuildLah.Inventory.Models;
using System;
using System.Collections.Generic;

namespace BuildLah.Project.Models
{
    public class AddQuotationRequestModel
    {
        public string LeadId { get; set; }
        public int? QuotationNumber { get; set; }
        public DateTime Date { get; set; } 
        public string Remarks { get; set; }
        public Guid PaymentTermId { get; set; }
        public Guid? BankDetailsId { get; set; }
        public decimal TotalDiscountAmount { get; set; }
        public decimal TotalDiscountPercentage { get; set; }
        public decimal TotalAmount { get; set; }

        public List<QuotationRow> Rows { get; set; }
    }

    public class QuotationRow
    {
        public string? Id { get; set; }
        public string? CategoryId { get; set; }
        public int Index { get; set; }
        public string? ItemId { get; set; }
        public string ItemName { get; set; }
        public string? ParentRowId { get; set; }
        public bool IsSubHeading { get; set; }
        public string Description { get; set; }
        public int? Quantity { get; set; }
        public string? Unit { get; set; }
        public decimal? CostPerUnit { get; set; }
        public decimal? UnitPrice { get; set; }
        public decimal? DiscountAmount { get; set; }
        public decimal? DiscountPercentage { get; set; }
        public decimal? TaxPercentage { get; set; }
        public decimal? Amount { get; set; }
        public string? Remarks { get; set; }
        public bool IsHightlight { get; set; }
        public bool RateChangeable { get; set; }
        public bool? ComplimentaryGift { get; set; }
    }
}
