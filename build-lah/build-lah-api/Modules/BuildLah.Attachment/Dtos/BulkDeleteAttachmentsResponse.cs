using System.Collections.Generic;

namespace BuildLah.Attachment.Dtos
{
    public class BulkDeleteAttachmentsResponse
    {
        public int TotalAttachments { get; set; }
        public int SuccessCount { get; set; }
        public int FailureCount { get; set; }
        public List<BulkDeleteResult> Results { get; set; } = new List<BulkDeleteResult>();

        public bool AllSuccessful => FailureCount == 0;
        public bool PartialSuccess => SuccessCount > 0 && FailureCount > 0;
        public bool AllFailed => SuccessCount == 0;
    }
}
