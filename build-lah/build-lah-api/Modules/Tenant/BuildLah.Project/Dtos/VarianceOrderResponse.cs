using BuildLah.Project.Models;
using System;
using System.Collections.Generic;

namespace BuildLah.Project.Dtos
{
    public class VarianceOrderResponse
    {
        public Guid Id { get; set; }
        public Guid ProjectId { get; set; }
        public string ProjectCode { get; set; }
        public string ProjectName { get; set; }
        public int VarianceNumber { get; set; }
        public string VarianceCode { get; set; }
        public string Description { get; set; }
        public string? Remarks { get; set; }
        public decimal TotalAmount { get; set; }
        public decimal? DiscountPercentage { get; set; }
        public decimal? DiscountAmount { get; set; }
        public bool ShowDiscountColumn { get; set; }
        public bool ShowTaxColumn { get; set; }
        public VarianceStatus Status { get; set; }
        public DateTime? SubmittedDate { get; set; }
        public DateTime? ApprovedDate { get; set; }
        public DateTime? RejectedDate { get; set; }
        public string RejectionReason { get; set; }
        public Guid? VoidedBy { get; set; }
        public string VoidedByName { get; set; }
        public DateTime? VoidedDate { get; set; }
        public string VoidReason { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public Guid CreatedBy { get; set; }
        public string CreatedByName { get; set; }
        public List<VarianceOrderRowResponse> Rows { get; set; } = new List<VarianceOrderRowResponse>();
    }
}
