using BuildLah.Attachment.Models;
using System;

namespace BuildLah.Attachment.Dtos
{
    public class CreateFolderRequest
    {
        /// <summary>
        /// Folder name (required, max 255 characters)
        /// </summary>
        public string Name { get; set; }

        /// <summary>
        /// Parent folder ID - null for root level folder
        /// </summary>
        public Guid? ParentFolderId { get; set; }

        /// <summary>
        /// Reference to entity (Project, Lead, etc.)
        /// </summary>
        public Guid ReferenceId { get; set; }

        /// <summary>
        /// Module this folder belongs to
        /// </summary>
        public AttachmentModule Module { get; set; }

        /// <summary>
        /// Optional sub-module
        /// </summary>
        public AttachmentSubModule? SubModule { get; set; }

        /// <summary>
        /// Hex color code for UI (e.g., "#FF5733")
        /// </summary>
        public string Color { get; set; }

        /// <summary>
        /// Content category for categorizing folders (e.g., "Photos", "Documents", "Videos")
        /// </summary>
        public string? ContentCategory { get; set; }
    }
}
