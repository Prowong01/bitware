using System;

namespace BuildLah.Attachment.Dtos
{
    public class BulkAttachmentResult
    {
        public string FileName { get; set; }
        public bool Success { get; set; }
        public AttachmentResponse? Data { get; set; }
        public string? ErrorMessage { get; set; }
    }
}
