using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using BuildLah.Attachment.Models;

namespace BuildLah.Attachment.Dtos
{
    public class AttachmentResponse
    {
        public Guid Id { get; set; }

        /// <summary>
        /// Display name for the attachment
        /// </summary>
        public string DisplayName { get; set; }

        /// <summary>
        /// Original filename as uploaded by user (for display)
        /// </summary>
        public string FileName { get; set; }

        /// <summary>
        /// SAS URL for downloading the file with original filename (Content-Disposition: attachment; filename="...")
        /// </summary>
        public string DownloadUrl { get; set; }

        /// <summary>
        /// SAS URL for displaying the file directly in browser (Content-Disposition: inline)
        /// </summary>
        public string DisplayUrl { get; set; }

        public Guid ReferenceId { get; set; }
        public AttachmentModule Module { get; set; }
        public AttachmentSubModule? SubModule { get; set; }
        public string? ContentCategory { get; set; }
        public long FileSize { get; set; }
        public string ContentType { get; set; }

        /// <summary>
        /// Folder this file belongs to (null = root level)
        /// </summary>
        public Guid? FolderId { get; set; }

        /// <summary>
        /// Folder name (if in a folder)
        /// </summary>
        public string FolderName { get; set; }

        /// <summary>
        /// Full folder path (e.g., "Folder A > Subfolder B") - used for pinned items from subfolders
        /// </summary>
        public string FolderPath { get; set; }

        /// <summary>
        /// Whether this file is pinned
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

        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }

        /// <summary>
        /// Human-readable file size
        /// </summary>
        public string FileSizeFormatted => FormatFileSize(FileSize);

        /// <summary>
        /// File extension for UI purposes
        /// </summary>
        public string FileExtension => System.IO.Path.GetExtension(FileName)?.ToLowerInvariant();

        private static string FormatFileSize(long bytes)
        {
            string[] sizes = { "B", "KB", "MB", "GB" };
            int order = 0;
            double size = bytes;

            while (size >= 1024 && order < sizes.Length - 1)
            {
                order++;
                size = size / 1024;
            }

            return $"{size:0.##} {sizes[order]}";
        }
    }
}
