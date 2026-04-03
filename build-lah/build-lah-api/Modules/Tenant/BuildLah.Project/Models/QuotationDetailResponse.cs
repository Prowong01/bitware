using BuildLah.Inventory.Models;
using BuildLah.Project.Models;

public class QuotationDetailResponse
{
    public Guid Id { get; set; }
    public int QuotationNumber { get; set; }
    public string QuotationCode { get; set; }
    public Guid LeadId { get; set; }
    public Guid PaymentTermId { get; set; }
    public Guid? BackDetailsId { get; set; }
    public string PropertyName { get; set; }
    public string Location { get; set; }
    public QuotationStatus Status { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal DiscountPercentage { get; set; }
    public DateTime CreatedAt { get; set; }
    public string Remarks { get; set; }
    public string DeliveryOrderRemarks { get; set; }
    public bool ShowDiscountColumn { get; set; }
    public bool ShowTaxColumn { get; set; }
    public List<QuotationRowResponse> Rows { get; set; }
}

public class QuotationRowResponse
{
    public Guid Id { get; set; }
    public Guid? CategoryId { get; set; }
    public int Index { get; set; }
    public Guid? ItemId { get; set; }
    public string ItemName { get; set; }
    public Guid? ParentRowId { get; set; }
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
