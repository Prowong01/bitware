using BuildLah.Attachment.Models;
using BuildLah.Data.Core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Attachment.Domains
{
    public class Attachment : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        /// <summary>
        /// Display name for the attachment (max 255 characters)
        /// </summary>
        public string DisplayName { get; set; }
        /// <summary>
        /// Unique filename stored in blob storage (with GUID and timestamp)
        /// </summary>
        public string FileName { get; set; }

        /// <summary>
        /// Original filename as uploaded by user (for display purposes)
        /// </summary> 
        public string OriginalFileName { get; set; }

        /// <summary>
        /// Direct blob path for efficient access and deletion
        /// Example: Document/tenant-123/Inventory/Item/filename.pdf
        /// </summary>
        public string BlobPath { get; set; }

        /// <summary>
        /// Reference to the entity this attachment belongs to
        /// </summary>
        public Guid ReferenceId { get; set; }

        /// <summary>
        /// Module/feature this attachment belongs to
        /// </summary>
        public AttachmentModule Module { get; set; }

        /// <summary>
        /// Optional sub-module for finer categorization
        /// </summary>
        public AttachmentSubModule? SubModule { get; set; }

        /// <summary>
        /// Content category for categorizing attachments (e.g., Photos, Documents, Videos)
        /// </summary>
        public string? ContentCategory { get; set; }

        /// <summary>
        /// File size in bytes
        /// </summary>
        public long FileSize { get; set; }

        /// <summary>
        /// MIME content type
        /// </summary>
        public string ContentType { get; set; }

        /// <summary>
        /// Folder this attachment belongs to - null indicates root level
        /// </summary>
        public Guid? FolderId { get; set; }

        /// <summary>
        /// Navigation property to folder
        /// </summary>
        public Folder Folder { get; set; }

        /// <summary>
        /// Whether this attachment is pinned for quick access
        /// </summary>
        public bool IsPinned { get; set; }

        /// <summary>
        /// Created by user ID
        /// </summary>
        public Guid CreatedBy { get; set; }

        /// <summary>
        /// Created by user name (denormalized for easy access)
        /// </summary>
        public string CreatedByName { get; set; }

        // Audit fields
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}