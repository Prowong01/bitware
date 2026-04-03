using BuildLah.Attachment.Models;
using System;

namespace BuildLah.Attachment.Dtos
{
    public class FolderResponse
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public Guid? ParentFolderId { get; set; }
        public Guid ReferenceId { get; set; }
        public AttachmentModule Module { get; set; }
        public AttachmentSubModule? SubModule { get; set; }
        public string Color { get; set; }
        public string? ContentCategory { get; set; }
        public bool IsPinned { get; set; }
        public int DisplayOrder { get; set; }

        /// <summary>
        /// Number of files in this folder (not recursive)
        /// </summary>
        public int FileCount { get; set; }

        /// <summary>
        /// Number of subfolders in this folder
        /// </summary>
        public int SubfolderCount { get; set; }

        /// <summary>
        /// Total size of files in this folder in bytes (not recursive)
        /// </summary>
        public long TotalSize { get; set; }

        /// <summary>
        /// Human-readable file size
        /// </summary>
        public string TotalSizeFormatted => FormatFileSize(TotalSize);

        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }

        private static string FormatFileSize(long bytes)
        {
            if (bytes == 0) return "0 B";

            string[] sizes = { "B", "KB", "MB", "GB", "TB" };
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
