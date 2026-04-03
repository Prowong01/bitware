using BuildLah.Attachment.Models;
using System;

namespace BuildLah.Attachment.Dtos
{
    public class GetFolderTreeRequest
    {
        /// <summary>
        /// Reference ID (required)
        /// </summary>
        public Guid ReferenceId { get; set; }

        /// <summary>
        /// Module (required)
        /// </summary>
        public AttachmentModule Module { get; set; }

        /// <summary>
        /// Sub-module (optional)
        /// </summary>
        public AttachmentSubModule? SubModule { get; set; }

        /// <summary>
        /// Include file counts for each folder (default: true)
        /// </summary>
        public bool IncludeFileCounts { get; set; } = true;
    }
}
