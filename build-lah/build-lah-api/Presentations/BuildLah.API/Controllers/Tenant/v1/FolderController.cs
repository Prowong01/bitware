using BuildLah.Api.Controllers;
using BuildLah.Attachment.Dtos;
using BuildLah.Attachment.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace BuildLah.API.Controllers.Tenant.v1
{
    [Route("api/v1/tenant/folders")]
    [Authorize]
    [ApiController]
    public class FolderController : BaseApiController
    {
        private readonly IFolderService _folderService;

        public FolderController(IFolderService folderService)
        {
            _folderService = folderService;
        }

        /// <summary>
        /// Create a new folder
        /// </summary>
        /// <param name="request">Folder creation details</param>
        /// <returns>Created folder information</returns>
        [HttpPost]
        public async Task<IActionResult> CreateFolder([FromBody] CreateFolderRequest request)
        {
            var result = await _folderService.CreateFolderAsync(request);
            return Result(result);
        }

        /// <summary>
        /// Get folder by ID with statistics
        /// </summary>
        /// <param name="id">Folder ID</param>
        /// <returns>Folder details with file count, subfolder count, and total size</returns>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetFolderById(Guid id)
        {
            var result = await _folderService.GetFolderByIdAsync(id);
            return Result(result);
        }

        /// <summary>
        /// Get folder tree structure for a reference entity
        /// </summary>
        /// <param name="request">Filter parameters including reference ID and module</param>
        /// <returns>Hierarchical folder tree</returns>
        [HttpGet("tree")]
        public async Task<IActionResult> GetFolderTree([FromQuery] GetFolderTreeRequest request)
        {
            var result = await _folderService.GetFolderTreeAsync(request);
            return Result(result);
        }

        /// <summary>
        /// Get folder contents (subfolders and files) with pagination
        /// </summary>
        /// <param name="request">Filter and pagination parameters</param>
        /// <returns>Paginated folder contents including subfolders and files</returns>
        [HttpGet("contents")]
        public async Task<IActionResult> GetFolderContents([FromQuery] GetFolderContentsRequest request)
        {
            var result = await _folderService.GetFolderContentsAsync(request);
            return Result(result);
        }

        /// <summary>
        /// Update folder properties
        /// </summary>
        /// <param name="id">Folder ID</param>
        /// <param name="request">Updated folder properties</param>
        /// <returns>Updated folder information</returns>
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateFolder(Guid id, [FromBody] UpdateFolderRequest request)
        {
            var result = await _folderService.UpdateFolderAsync(id, request);
            return Result(result);
        }

        /// <summary>
        /// Delete a folder (soft delete)
        /// </summary>
        /// <param name="id">Folder ID</param>
        /// <param name="deleteContents">If true, cascade delete all subfolders and attachments. If false, move subfolders and attachments to parent folder (or root if no parent).</param>
        /// <returns>Success status</returns>
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteFolder(Guid id, [FromQuery] bool deleteContents = false)
        {
            var result = await _folderService.DeleteFolderAsync(id, deleteContents);
            return Result(result);
        }

        /// <summary>
        /// Move folder to a different parent
        /// </summary>
        /// <param name="id">Folder ID to move</param>
        /// <param name="request">New parent folder ID (null = move to root)</param>
        /// <returns>Updated folder information</returns>
        [HttpPost("{id}/move")]
        public async Task<IActionResult> MoveFolder(Guid id, [FromBody] MoveFolderRequest request)
        {
            var result = await _folderService.MoveFolderAsync(id, request);
            return Result(result);
        }

        /// <summary>
        /// Get breadcrumb trail for a folder
        /// </summary>
        /// <param name="id">Folder ID (null for root)</param>
        /// <returns>List of breadcrumb items from root to current folder</returns>
        [HttpGet("{id}/breadcrumbs")]
        public async Task<IActionResult> GetBreadcrumbs(Guid? id)
        {
            var result = await _folderService.GetBreadcrumbsAsync(id);
            return Result(result);
        }

        /// <summary>
        /// Toggle pin status of a folder
        /// </summary>
        /// <param name="id">Folder ID</param>
        /// <returns>Updated folder information</returns>
        [HttpPost("{id}/pin")]
        public async Task<IActionResult> ToggleFolderPin(Guid id)
        {
            var result = await _folderService.ToggleFolderPinAsync(id);
            return Result(result);
        }
    }
}
