using System;
using System.Collections.Generic;

namespace BuildLah.Attachment.Dtos
{
    public class BulkMoveAttachmentsResponse
    {
        public int TotalAttachments { get; set; }
        public int SuccessCount { get; set; }
        public int FailureCount { get; set; }
        public List<BulkMoveResult> Results { get; set; }
    }

    public class BulkMoveResult
    {
        public Guid AttachmentId { get; set; }
        public bool Success { get; set; }
        public string ErrorMessage { get; set; }
    }
}
