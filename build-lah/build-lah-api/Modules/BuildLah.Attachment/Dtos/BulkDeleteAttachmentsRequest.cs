using System;
using System.Collections.Generic;

namespace BuildLah.Attachment.Dtos
{
    public class BulkDeleteAttachmentsRequest
    {
        public List<Guid> AttachmentIds { get; set; } = new List<Guid>();
    }
}
