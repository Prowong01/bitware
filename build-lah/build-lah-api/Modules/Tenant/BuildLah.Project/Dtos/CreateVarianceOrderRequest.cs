using System;
using System.Collections.Generic;

namespace BuildLah.Project.Dtos
{
    public class CreateVarianceOrderRequest
    {
        public Guid ProjectId { get; set; }
        public string Description { get; set; }
        public string? Remarks { get; set; }
        public decimal? DiscountPercentage { get; set; }
        public decimal? DiscountAmount { get; set; }
        public bool ShowDiscountColumn { get; set; } = true;
        public bool ShowTaxColumn { get; set; } = true;
        public List<VarianceOrderRowRequest> Rows { get; set; } = new List<VarianceOrderRowRequest>();
    }
}
