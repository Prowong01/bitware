using System;

namespace BuildLah.Attachment.Dtos
{
    public class BulkDeleteResult
    {
        public Guid AttachmentId { get; set; }
        public bool Success { get; set; }
        public string? ErrorMessage { get; set; }
    }
}
