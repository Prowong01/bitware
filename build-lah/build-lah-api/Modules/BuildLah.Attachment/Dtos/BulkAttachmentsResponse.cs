using System.Collections.Generic;
using System.Linq;

namespace BuildLah.Attachment.Dtos
{
    public class BulkAttachmentsResponse
    {
        public int TotalFiles { get; set; }
        public int SuccessCount { get; set; }
        public int FailureCount { get; set; }
        public List<BulkAttachmentResult> Results { get; set; } = new List<BulkAttachmentResult>();

        public bool AllSuccessful => FailureCount == 0;
        public bool PartialSuccess => SuccessCount > 0 && FailureCount > 0;
        public bool AllFailed => SuccessCount == 0;
    }
}
