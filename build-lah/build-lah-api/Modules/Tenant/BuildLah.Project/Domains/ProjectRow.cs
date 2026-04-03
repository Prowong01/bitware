using BuildLah.Data.Core;

namespace BuildLah.Project.Domains
{
    public class ProjectRow : TenantEntityBase
    {
        public Guid? CategoryId { get; set; }
        public int Index { get; set; }
        public Guid? ProjectQuotationId { get; set; }
        public Guid? ProjectVarianceId { get; set; }
        public Guid? ParentRowId { get; set; }
        public bool IsSubHeading { get; set; }
        public string? Description { get; set; }
        public int? Quantity { get; set; }
        public string? Unit { get; set; }
        public decimal? CostPerUnit { get; set; }
        public decimal? UnitPrice { get; set; }
        public decimal? DiscountAmount { get; set; }
        public decimal? DiscountPercentage { get; set; }
        public Guid? ItemId { get; set; }
        public string? ItemName { get; set; }
        public decimal? TaxPercentage { get; set; }
        public decimal? Amount { get; set; }
        public string? Remarks { get; set; }
        public bool? ComplimentaryGift { get; set; }
        public bool IsHightlight { get; set; }
        public bool IsOmission { get; set; } = false;
        public ProjectQuotation? ProjectQuotation { get; set; }
        public ProjectVariance? ProjectVariance { get; set; }
    }
}
