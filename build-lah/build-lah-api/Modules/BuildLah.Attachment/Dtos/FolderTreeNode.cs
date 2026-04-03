using BuildLah.Attachment.Models;
using System;
using System.Collections.Generic;

namespace BuildLah.Attachment.Dtos
{
    public class FolderTreeNode
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public Guid? ParentFolderId { get; set; }
        public Guid ReferenceId { get; set; }
        public AttachmentModule Module { get; set; }
        public AttachmentSubModule? SubModule { get; set; }
        public string Color { get; set; }
        public bool IsPinned { get; set; }
        public int FileCount { get; set; }
        public int SubfolderCount { get; set; }
        public int DisplayOrder { get; set; }

        /// <summary>
        /// Child folders (recursive structure)
        /// </summary>
        public List<FolderTreeNode> Children { get; set; } = new List<FolderTreeNode>();

        /// <summary>
        /// Folder depth level (0 = root)
        /// </summary>
        public int Level { get; set; }
    }
}
