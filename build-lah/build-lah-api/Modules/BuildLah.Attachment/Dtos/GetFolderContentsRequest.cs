using BuildLah.Attachment.Models;
using BuildLah.Library.Core;
using System;

namespace BuildLah.Attachment.Dtos
{
    public class GetFolderContentsRequest : PagedRequest
    {
        /// <summary>
        /// Folder ID - null for root level
        /// If provided, ReferenceId/Module/SubModule are optional (derived from folder)
        /// </summary>
        public Guid? FolderId { get; set; }

        /// <summary>
        /// Reference ID (required only if FolderId is null)
        /// </summary>
        public Guid? ReferenceId { get; set; }

        /// <summary>
        /// Module (required only if FolderId is null)
        /// </summary>
        public AttachmentModule? Module { get; set; }

        /// <summary>
        /// Sub-module (optional)
        /// </summary>
        public AttachmentSubModule? SubModule { get; set; }

        /// <summary>
        /// Filter by content category (optional, e.g., "Photos", "Documents", "Videos")
        /// </summary>
        public string? ContentCategory { get; set; }

        /// <summary>
        /// Include only pinned items (optional)
        /// </summary>
        public bool? OnlyPinned { get; set; }
    }
}
