using System;

namespace BuildLah.Project.Models
{
    public class FormAttachment
    {
        public Guid AttachmentId { get; set; }
        public string DisplayUrl { get; set; } = string.Empty;
        public string FileName { get; set; } = string.Empty;
    }
}
