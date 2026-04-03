using BuildLah.Project.Models;
using System;

namespace BuildLah.Project.Dtos
{
    public class VarianceOrderListingResponse
    {
        public Guid Id { get; set; }
        public string VarianceCode { get; set; }
        public string ItemsSummary { get; set; }
        public string ClientName { get; set; }
        public string PersonInCharge { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public VarianceStatus Status { get; set; }
        public Guid CreatedBy { get; set; }
        public string CreatedByName { get; set; }
        public decimal TotalAmount { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
