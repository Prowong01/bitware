using BuildLah.Attachment.Dtos;
using BuildLah.Attachment.Models;
using BuildLah.Commons;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace BuildLah.Attachment.Services
{
    public interface IFolderService
    {
        /// <summary>
        /// Create a new folder
        /// </summary>
        Task<ServiceResponse<FolderResponse>> CreateFolderAsync(CreateFolderRequest request);

        /// <summary>
        /// Get folder by ID
        /// </summary>
        Task<ServiceResponse<FolderResponse>> GetFolderByIdAsync(Guid folderId);

        /// <summary>
        /// Get folder tree structure for a reference entity
        /// </summary>
        Task<ServiceResponse<List<FolderTreeNode>>> GetFolderTreeAsync(GetFolderTreeRequest request);

        /// <summary>
        /// Get folder contents (subfolders + files) with pagination
        /// </summary>
        Task<ServiceResponse<FolderContentsResponse>> GetFolderContentsAsync(GetFolderContentsRequest request);

        /// <summary>
        /// Update folder properties
        /// </summary>
        Task<ServiceResponse<FolderResponse>> UpdateFolderAsync(Guid folderId, UpdateFolderRequest request);

        /// <summary>
        /// Delete folder (soft delete)
        /// </summary>
        Task<ServiceResponse<bool>> DeleteFolderAsync(Guid folderId, bool deleteContents = false);

        /// <summary>
        /// Move folder to a different parent
        /// </summary>
        Task<ServiceResponse<FolderResponse>> MoveFolderAsync(Guid folderId, MoveFolderRequest request);

        /// <summary>
        /// Get breadcrumb trail for a folder
        /// </summary>
        Task<ServiceResponse<List<BreadcrumbItem>>> GetBreadcrumbsAsync(Guid? folderId);

        /// <summary>
        /// Toggle pin status of a folder
        /// </summary>
        Task<ServiceResponse<FolderResponse>> ToggleFolderPinAsync(Guid folderId);
    }
}
