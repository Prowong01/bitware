using BuildLah.Attachment.Models;
using BuildLah.Data.Core;
using System;
using System.Collections.Generic;

namespace BuildLah.Attachment.Domains
{
    /// <summary>
    /// Folder entity for hierarchical file organization
    /// </summary>
    public class Folder : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        /// <summary>
        /// Folder name (max 255 characters)
        /// </summary>
        public string Name { get; set; }

        /// <summary>
        /// Parent folder ID - null indicates root folder
        /// </summary>
        public Guid? ParentFolderId { get; set; }

        /// <summary>
        /// Navigation property to parent folder
        /// </summary>
        public Folder ParentFolder { get; set; }

        /// <summary>
        /// Materialized path for efficient hierarchy queries
        /// Format: "/" for root, "/{parentId}" for first level, "/{parentId}/{childId}" for deeper levels
        /// Example: "/123e4567-e89b-12d3-a456-426614174000/789e4567-e89b-12d3-a456-426614174001"
        /// </summary>
        public string Path { get; set; }

        /// <summary>
        /// Reference to the entity this folder belongs to (Project, Lead, etc.)
        /// </summary>
        public Guid ReferenceId { get; set; }

        /// <summary>
        /// Module this folder belongs to
        /// </summary>
        public AttachmentModule Module { get; set; }

        /// <summary>
        /// Optional sub-module for finer categorization
        /// </summary>
        public AttachmentSubModule? SubModule { get; set; }

        /// <summary>
        /// Hex color code for UI customization (e.g., "#FF5733")
        /// </summary>
        public string Color { get; set; }

        /// <summary>
        /// Content category for categorizing folders (e.g., Photos, Documents, Videos)
        /// </summary>
        public string? ContentCategory { get; set; }

        /// <summary>
        /// Whether this folder is pinned for quick access
        /// </summary>
        public bool IsPinned { get; set; }

        /// <summary>
        /// Order/position within parent folder (for custom sorting)
        /// </summary>
        public int DisplayOrder { get; set; }

        // Audit fields (from interfaces)
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }

        // Navigation properties
        /// <summary>
        /// Child folders within this folder
        /// </summary>
        public ICollection<Folder> ChildFolders { get; set; }

        /// <summary>
        /// Attachments directly in this folder
        /// </summary>
        public ICollection<Attachment> Attachments { get; set; }
    }
}
