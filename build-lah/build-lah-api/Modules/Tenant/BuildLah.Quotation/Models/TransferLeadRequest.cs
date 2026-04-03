using System;

namespace BuildLah.Lead.Models
{
    /// <summary>
    /// Request to transfer a lead to a different handler
    /// </summary>
    public class TransferLeadRequest
    {
        public Guid NewHandlerId { get; set; }
        public string? Remarks { get; set; }
    }
}
