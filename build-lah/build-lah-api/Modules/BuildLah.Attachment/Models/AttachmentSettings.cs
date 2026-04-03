using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Attachment.Models
{
    public class AttachmentSettings
    {
        /// <summary>
        /// Azure Blob Storage container name for attachments
        /// </summary>
        public string ContainerName { get; set; } 

        /// <summary>
        /// Maximum file size allowed in MB
        /// </summary>
        public int MaxFileSizeInMB { get; set; } 

        /// <summary>
        /// Maximum file size in bytes (calculated from MaxFileSizeInMB)
        /// </summary>
        public long MaxFileSizeInBytes => MaxFileSizeInMB * 1024 * 1024;

        /// <summary>
        /// List of allowed file extensions
        /// </summary>
        public List<string> AllowedFileExtensions { get; set; }

        /// <summary>
        /// Base path structure for blob storage
        /// Default: Document/{TenantId}/{Module}/{SubModule}
        /// </summary>
        public string BasePath { get; set; }

        /// <summary>
        /// Maximum number of files allowed in a single bulk upload
        /// Configurable via appsettings.json
        /// </summary>
        public int MaxBulkUploadCount { get; set; }

        /// <summary>
        /// Maximum total size for all files in a bulk upload (in bytes)
        /// Configurable via appsettings.json
        /// </summary>
        public long MaxBulkUploadTotalSize { get; set; }

        /// <summary>
        /// Maximum number of attachments that can be deleted in a single bulk delete operation
        /// Configurable via appsettings.json
        /// </summary>
        public int MaxBulkDeleteCount { get; set; }

        /// <summary>
        /// Maximum folder nesting depth to prevent performance issues
        /// Default: 10 levels
        /// </summary>
        public int MaxFolderDepth { get; set; } = 5;

        /// <summary>
        /// Maximum number of items (folders + files) to return in folder contents
        /// Default: 100
        /// </summary>
        public int MaxFolderContentsPageSize { get; set; } = 100;

        /// <summary>
        /// Enable folder tree caching (recommended for production)
        /// Default: true
        /// </summary>
        public bool EnableFolderTreeCache { get; set; } = true;

        /// <summary>
        /// Folder tree cache duration in minutes
        /// Default: 60 minutes
        /// </summary>
        public int FolderTreeCacheDurationMinutes { get; set; } = 60;

        /// <summary>
        /// Maximum number of folders to move/delete in bulk operations
        /// Default: 50
        /// </summary>
        public int MaxBulkFolderOperations { get; set; } = 50;
    }
}