using System;
using System.Collections.Generic;

namespace BuildLah.Attachment.Dtos
{
    public class BulkMoveAttachmentsRequest
    {
        public List<Guid> AttachmentIds { get; set; }
        public Guid? NewFolderId { get; set; }
    }
}
