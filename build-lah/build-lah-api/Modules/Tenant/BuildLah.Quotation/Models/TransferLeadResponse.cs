using System;

namespace BuildLah.Lead.Models
{
    /// <summary>
    /// Response containing transfer details including previous and new handler information
    /// </summary>
    public class TransferLeadResponse
    {
        public Guid LeadId { get; set; }
        public GetHandlerResponse PreviousHandler { get; set; }
        public GetHandlerResponse NewHandler { get; set; }
        public DateTime TransferredAt { get; set; }
        public string? Remarks { get; set; }
    }
}
