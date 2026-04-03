using System;
using System.Collections.Generic;
using BuildLah.Attachment.Models;
using Microsoft.AspNetCore.Http;

namespace BuildLah.Attachment.Dtos
{
    public class CreateBulkAttachmentsRequest
    {
        public List<IFormFile> Files { get; set; } = new List<IFormFile>();
        public Guid ReferenceId { get; set; }
        public AttachmentModule Module { get; set; }
        public AttachmentSubModule? SubModule { get; set; }
        public string? ContentCategory { get; set; }

        /// <summary>
        /// Folder to upload files into (optional, null = root)
        /// </summary>
        public Guid? FolderId { get; set; }
    }
}
