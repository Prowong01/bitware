using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using BuildLah.Attachment.Models;
using Microsoft.AspNetCore.Http;

namespace BuildLah.Attachment.Dtos
{
    public class CreateAttachmentRequest
    {
        public IFormFile File { get; set; }
        public Guid ReferenceId { get; set; }
        public AttachmentModule Module { get; set; }
        public AttachmentSubModule? SubModule { get; set; }
        public string? ContentCategory { get; set; }

        /// <summary>
        /// Folder to upload file into (optional, null = root)
        /// </summary>
        public Guid? FolderId { get; set; }
    }

    public class BulkUploadAttachmentRequest
    {
        public List<IFormFile> Files { get; set; } = new List<IFormFile>();
        public Guid ReferenceId { get; set; }
        public AttachmentModule Module { get; set; }
        public AttachmentSubModule? SubModule { get; set; }
    }

    public class BulkDownloadAttachmentRequest
    {
        public List<Guid> AttachmentIds { get; set; } = new List<Guid>();
    }
}
