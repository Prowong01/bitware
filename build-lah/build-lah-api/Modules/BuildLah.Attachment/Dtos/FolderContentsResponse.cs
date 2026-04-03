using System.Collections.Generic;

namespace BuildLah.Attachment.Dtos
{
    public class FolderContentsResponse
    {
        /// <summary>
        /// Current folder information (null if root)
        /// </summary>
        public FolderResponse CurrentFolder { get; set; }

        /// <summary>
        /// Breadcrumb trail from root to current folder
        /// </summary>
        public List<BreadcrumbItem> Breadcrumbs { get; set; }

        /// <summary>
        /// Subfolders in current folder
        /// </summary>
        public List<FolderResponse> Folders { get; set; }

        /// <summary>
        /// Files in current folder
        /// </summary>
        public List<AttachmentResponse> Files { get; set; }

        /// <summary>
        /// Pinned attachments from all descendant subfolders (only populated at root level)
        /// </summary>
        public List<AttachmentResponse> PinnedFromSubfolders { get; set; }

        /// <summary>
        /// Total number of folders (before pagination)
        /// </summary>
        public int TotalFolders { get; set; }

        /// <summary>
        /// Total number of files (before pagination)
        /// </summary>
        public int TotalFiles { get; set; }

        /// <summary>
        /// Total pages for pagination
        /// </summary>
        public int TotalPages { get; set; }

        /// <summary>
        /// Current page number
        /// </summary>
        public int CurrentPage { get; set; }

        /// <summary>
        /// Whether user can create folders at this level
        /// </summary>
        public bool CanCreateFolder { get; set; }
    }
}
