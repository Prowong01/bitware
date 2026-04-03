using AutoMapper;
using BuildLah.Attachment.Domains;
using BuildLah.Attachment.Dtos;
using BuildLah.Attachment.Dtos.Validators;
using BuildLah.Attachment.Models;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Data.Core;
using BuildLah.Library.Extensions;
using BuildLah.StorageServices.Models;
using BuildLah.StorageServices.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace BuildLah.Attachment.Services
{
    public class FolderService : IFolderService
    {
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IErrorMessages _errorMessages;
        private readonly IMapper _mapper;
        private readonly ILogger<FolderService> _logger;
        private readonly AttachmentSettings _settings;
        private readonly IStorageService _storageService;

        public FolderService(
            ITenantUnitOfWork tenantUow,
            IErrorMessages errorMessages,
            IMapper mapper,
            ILogger<FolderService> logger,
            IOptionsMonitor<AttachmentSettings> settings,
            IStorageService storageService)
        {
            _tenantUow = tenantUow;
            _errorMessages = errorMessages;
            _mapper = mapper;
            _logger = logger;
            _settings = settings.CurrentValue;
            _storageService = storageService;
        }

        #region Create Folder

        public async Task<ServiceResponse<FolderResponse>> CreateFolderAsync(CreateFolderRequest request)
        {
            var serviceResponse = new ServiceResponse<FolderResponse>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new CreateFolderRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                _logger.LogInformation("Creating folder: {FolderName} for Reference: {ReferenceId}",
                    request.Name, request.ReferenceId);

                // Calculate path and validate depth
                string path = "/";
                int currentDepth = 0;

                if (request.ParentFolderId.HasValue)
                {
                    var parentFolder = await _tenantUow.GetRepository<Folder>()
                        .Table(true)
                        .FirstOrDefaultAsync(f => f.Id == request.ParentFolderId.Value);

                    if (parentFolder == null)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FOLDER_PARENT_NOT_FOUND.ToString()));
                        return serviceResponse;
                    }

                    // Enforce that child folders must inherit parent's ReferenceId, Module, and SubModule
                    if (request.ReferenceId != parentFolder.ReferenceId)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest("Child folder must have the same ReferenceId as its parent folder.", ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                        return serviceResponse;
                    }

                    if (request.Module != parentFolder.Module)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest("Child folder must have the same Module as its parent folder.", ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                        return serviceResponse;
                    }

                    if (request.SubModule != parentFolder.SubModule)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest("Child folder must have the same SubModule as its parent folder.", ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                        return serviceResponse;
                    }

                    // Calculate depth from path
                    currentDepth = parentFolder.Path.Split('/', StringSplitOptions.RemoveEmptyEntries).Length;
                    if (currentDepth >= _settings.MaxFolderDepth)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FOLDER_MAX_DEPTH_EXCEEDED.ToString()));
                        return serviceResponse;
                    }

                    path = $"{parentFolder.Path.TrimEnd('/')}/{parentFolder.Id}";
                }

                // Check for duplicate folder name at same level
                var duplicateExists = await _tenantUow.GetRepository<Folder>()
                    .Table(true)
                    .AnyAsync(f => f.Name == request.Name
                               && f.ParentFolderId == request.ParentFolderId
                               && f.ReferenceId == request.ReferenceId
                               && f.Module == request.Module);

                if (duplicateExists)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FOLDER_ALREADY_EXISTS.ToString()));
                    return serviceResponse;
                }

                // Create folder
                var folder = _mapper.Map<Folder>(request);
                folder.Path = path;

                await _tenantUow.GetRepository<Folder>().InsertAsync(folder);

                _logger.LogInformation("Folder created successfully: {FolderId}", folder.Id);

                var folderResponse = _mapper.Map<FolderResponse>(folder);
                folderResponse.FileCount = 0;
                folderResponse.SubfolderCount = 0;
                folderResponse.TotalSize = 0;

                serviceResponse.Data = folderResponse;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating folder: {FolderName}", request.Name);
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        #endregion

        #region Get Folder By Id

        public async Task<ServiceResponse<FolderResponse>> GetFolderByIdAsync(Guid folderId)
        {
            var serviceResponse = new ServiceResponse<FolderResponse>();

            if (folderId == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                var folder = await _tenantUow.GetRepository<Folder>()
                    .Table(true)
                    .FirstOrDefaultAsync(f => f.Id == folderId);

                if (folder == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FOLDER_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var folderResponse = _mapper.Map<FolderResponse>(folder);

                // Calculate stats
                var stats = await CalculateFolderStatsAsync(folder.Id);
                folderResponse.FileCount = stats.FileCount;
                folderResponse.SubfolderCount = stats.SubfolderCount;
                folderResponse.TotalSize = stats.TotalSize;

                serviceResponse.Data = folderResponse;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting folder: {FolderId}", folderId);
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        #endregion

        #region Get Folder Tree

        public async Task<ServiceResponse<List<FolderTreeNode>>> GetFolderTreeAsync(GetFolderTreeRequest request)
        {
            var serviceResponse = new ServiceResponse<List<FolderTreeNode>>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new GetFolderTreeRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                _logger.LogInformation("Getting folder tree for Reference: {ReferenceId}, Module: {Module}",
                    request.ReferenceId, request.Module);

                // Get all folders for the reference entity
                var query = _tenantUow.GetRepository<Folder>()
                    .Table(true)
                    .Where(f => f.ReferenceId == request.ReferenceId && f.Module == request.Module);

                if (request.SubModule.HasValue)
                {
                    query = query.Where(f => f.SubModule == request.SubModule);
                }

                var folders = await query
                    .OrderByDescending(f => f.IsPinned)  // Pinned folders first
                    .ThenBy(f => f.DisplayOrder)
                    .ThenBy(f => f.Name)
                    .ToListAsync();

                // OPTIMIZED: Batch calculate file counts if needed
                Dictionary<Guid, int> fileCountsMap = null;
                Dictionary<Guid, int> subfolderCountsMap = null;

                if (request.IncludeFileCounts)
                {
                    var folderIds = folders.Select(f => f.Id).ToList();

                    // Single query for all file counts
                    var fileCounts = await _tenantUow.GetRepository<Domains.Attachment>()
                        .Table(true)
                        .Where(a => a.FolderId.HasValue && folderIds.Contains(a.FolderId.Value))
                        .GroupBy(a => a.FolderId.Value)
                        .Select(g => new { FolderId = g.Key, Count = g.Count() })
                        .ToListAsync();

                    fileCountsMap = fileCounts.ToDictionary(x => x.FolderId, x => x.Count);

                    // Calculate subfolder counts
                    subfolderCountsMap = folders
                        .Where(f => f.ParentFolderId.HasValue)
                        .GroupBy(f => f.ParentFolderId.Value)
                        .ToDictionary(g => g.Key, g => g.Count());
                }

                // Build tree structure
                var tree = BuildFolderTree(folders, null, fileCountsMap, subfolderCountsMap, 0);

                serviceResponse.Data = tree;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting folder tree");
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        #endregion

        #region Get Folder Contents

        public async Task<ServiceResponse<FolderContentsResponse>> GetFolderContentsAsync(GetFolderContentsRequest request)
        {
            var serviceResponse = new ServiceResponse<FolderContentsResponse>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new GetFolderContentsRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                _logger.LogInformation("Getting folder contents for Folder: {FolderId}", request.FolderId);

                var response = new FolderContentsResponse
                {
                    CurrentPage = request.CurrentPage,
                    Breadcrumbs = new List<BreadcrumbItem>()
                };

                // Determine ReferenceId and Module (either from request or from folder)
                Guid referenceId;
                AttachmentModule module;
                AttachmentSubModule? subModule = request.SubModule;

                // Get current folder if specified
                Folder currentFolder = null;
                if (request.FolderId.HasValue)
                {
                    currentFolder = await _tenantUow.GetRepository<Folder>()
                        .Table(true)
                        .FirstOrDefaultAsync(f => f.Id == request.FolderId.Value);

                    if (currentFolder == null)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FOLDER_NOT_FOUND.ToString()));
                        return serviceResponse;
                    }

                    response.CurrentFolder = _mapper.Map<FolderResponse>(currentFolder);
                    response.Breadcrumbs = await GetBreadcrumbsOptimizedAsync(currentFolder);

                    // Calculate stats for current folder
                    var currentFolderFileStats = await _tenantUow.GetRepository<Domains.Attachment>()
                        .Table(true)
                        .Where(a => a.FolderId == currentFolder.Id)
                        .GroupBy(a => a.FolderId)
                        .Select(g => new { Count = g.Count(), TotalSize = g.Sum(x => x.FileSize) })
                        .FirstOrDefaultAsync();

                    var currentFolderSubfolderCount = await _tenantUow.GetRepository<Folder>()
                        .Table(true)
                        .Where(f => f.ParentFolderId == currentFolder.Id)
                        .CountAsync();

                    response.CurrentFolder.FileCount = currentFolderFileStats?.Count ?? 0;
                    response.CurrentFolder.SubfolderCount = currentFolderSubfolderCount;
                    response.CurrentFolder.TotalSize = currentFolderFileStats?.TotalSize ?? 0;

                    // Check depth for create permission
                    int depth = currentFolder.Path.Split('/', StringSplitOptions.RemoveEmptyEntries).Length;
                    response.CanCreateFolder = depth < _settings.MaxFolderDepth;

                    // Use folder's reference context
                    referenceId = currentFolder.ReferenceId;
                    module = currentFolder.Module;
                    subModule = currentFolder.SubModule;
                }
                else
                {
                    // Root level - use request parameters
                    if (!request.ReferenceId.HasValue || !request.Module.HasValue)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                        return serviceResponse;
                    }

                    referenceId = request.ReferenceId.Value;
                    module = request.Module.Value;

                    response.Breadcrumbs = new List<BreadcrumbItem>
                    {
                        new BreadcrumbItem { Id = null, Name = "Root", IsRoot = true }
                    };
                    response.CanCreateFolder = true;
                }

                // Get subfolders
                var foldersQuery = _tenantUow.GetRepository<Folder>()
                    .Table(true)
                    .Where(f => f.ParentFolderId == request.FolderId
                             && f.ReferenceId == referenceId
                             && f.Module == module);

                if (subModule.HasValue)
                {
                    foldersQuery = foldersQuery.Where(f => f.SubModule == subModule);
                }

                if (request.HasKeywords())
                {
                    foldersQuery = foldersQuery.Where(f => f.Name.Contains(request.Keywords));
                }

                if (request.ContentCategory != null)
                {
                    foldersQuery = foldersQuery.Where(a => a.ContentCategory == request.ContentCategory);
                }

                if (request.OnlyPinned == true)
                {
                    foldersQuery = foldersQuery.Where(f => f.IsPinned);
                }

                var folders = await foldersQuery
                    .OrderByDescending(f => f.IsPinned)  // Pinned folders first
                    .ThenBy(f => f.DisplayOrder)
                    .ThenBy(f => f.Name)
                    .ToListAsync();

                response.TotalFolders = folders.Count;

                // OPTIMIZED: Batch calculate folder stats
                if (folders.Any())
                {
                    var folderIds = folders.Select(f => f.Id).ToList();

                    // Single query for all file counts
                    var fileCounts = await _tenantUow.GetRepository<Domains.Attachment>()
                        .Table(true)
                        .Where(a => a.FolderId.HasValue && folderIds.Contains(a.FolderId.Value))
                        .GroupBy(a => a.FolderId.Value)
                        .Select(g => new { FolderId = g.Key, Count = g.Count(), TotalSize = g.Sum(x => x.FileSize) })
                        .ToListAsync();

                    var fileCountsMap = fileCounts.ToDictionary(x => x.FolderId, x => (x.Count, x.TotalSize));

                    // Single query for subfolder counts
                    var subfolderCounts = await _tenantUow.GetRepository<Folder>()
                        .Table(true)
                        .Where(f => f.ParentFolderId.HasValue && folderIds.Contains(f.ParentFolderId.Value))
                        .GroupBy(f => f.ParentFolderId.Value)
                        .Select(g => new { FolderId = g.Key, Count = g.Count() })
                        .ToListAsync();

                    var subfolderCountsMap = subfolderCounts.ToDictionary(x => x.FolderId, x => x.Count);

                    // Map folders with stats
                    response.Folders = folders.Select(folder =>
                    {
                        var folderResponse = _mapper.Map<FolderResponse>(folder);

                        if (fileCountsMap.TryGetValue(folder.Id, out var stats))
                        {
                            folderResponse.FileCount = stats.Count;
                            folderResponse.TotalSize = stats.TotalSize;
                        }

                        if (subfolderCountsMap.TryGetValue(folder.Id, out var subCount))
                        {
                            folderResponse.SubfolderCount = subCount;
                        }

                        return folderResponse;
                    }).ToList();
                }
                else
                {
                    response.Folders = new List<FolderResponse>();
                }

                // Get files with pagination
                var filesQuery = _tenantUow.GetRepository<Domains.Attachment>()
                    .Table(true)
                    .Where(a => a.FolderId == request.FolderId
                             && a.ReferenceId == referenceId
                             && a.Module == module);

                if (subModule.HasValue)
                {
                    filesQuery = filesQuery.Where(a => a.SubModule == subModule);
                }

                if (request.HasKeywords())
                {
                    filesQuery = filesQuery.Where(a => a.OriginalFileName.Contains(request.Keywords));
                }

                if (request.ContentCategory != null)
                {
                    filesQuery = filesQuery.Where(a => a.ContentCategory == request.ContentCategory);
                }

                if (request.OnlyPinned == true)
                {
                    filesQuery = filesQuery.Where(a => a.IsPinned);
                }

                // Apply sorting - pinned items always first, then by requested sort
                // First order by IsPinned descending (true=1 comes before false=0)
                var orderedFilesQuery = filesQuery.OrderByDescending(a => a.IsPinned);
                
                if (!string.IsNullOrEmpty(request.OrderBy))
                {
                    // SmartOrderBy detects already-ordered query and uses ThenBy automatically
                    filesQuery = orderedFilesQuery.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);
                }
                else
                {
                    // Default sorting by filename after pinned
                    filesQuery = request.IsOrderByDesc
                        ? orderedFilesQuery.ThenByDescending(a => a.DisplayName)
                        : orderedFilesQuery.ThenBy(a => a.DisplayName);
                }

                // Get total count before pagination
                response.TotalFiles = await filesQuery.CountAsync();

                // Apply pagination using Skip/Take from PagedRequest
                var files = await filesQuery
                    .Skip(request.Skip)
                    .Take(request.Take)
                    .ToListAsync();

                response.Files = _mapper.Map<List<AttachmentResponse>>(files);

                // Check if we're at root level (FolderId is null)
                bool isRootLevel = !request.FolderId.HasValue;

                if (isRootLevel)
                {
                    // Get all folders for this reference (both direct children and nested subfolders)
                    var descendantFoldersQuery = _tenantUow.GetRepository<Folder>()
                        .Table(true)
                        .Where(f => f.ReferenceId == referenceId
                                 && f.Module == module);

                    if (subModule.HasValue)
                    {
                        descendantFoldersQuery = descendantFoldersQuery.Where(f => f.SubModule == subModule);
                    }

                    var descendantFolderIds = await descendantFoldersQuery
                        .Select(f => f.Id)
                        .ToListAsync();

                    if (descendantFolderIds.Any())
                    {
                        // Query pinned attachments from all descendant folders
                        var pinnedFromSubfoldersQuery = _tenantUow.GetRepository<Domains.Attachment>()
                            .Table(true)
                            .Where(a => a.FolderId.HasValue
                                     && descendantFolderIds.Contains(a.FolderId.Value)
                                     && a.IsPinned == true
                                     && a.ReferenceId == referenceId
                                     && a.Module == module);

                        if (subModule.HasValue)
                        {
                            pinnedFromSubfoldersQuery = pinnedFromSubfoldersQuery.Where(a => a.SubModule == subModule);
                        }

                        // Apply same filters as main query for consistency
                        if (request.HasKeywords())
                        {
                            pinnedFromSubfoldersQuery = pinnedFromSubfoldersQuery.Where(a => a.OriginalFileName.Contains(request.Keywords));
                        }

                        if (request.ContentCategory != null)
                        {
                            pinnedFromSubfoldersQuery = pinnedFromSubfoldersQuery.Where(a => a.ContentCategory == request.ContentCategory);
                        }

                        // Apply sorting - same pattern as main files query
                        var orderedPinnedQuery = pinnedFromSubfoldersQuery.OrderByDescending(a => a.CreatedAt);

                        if (!string.IsNullOrEmpty(request.OrderBy))
                        {
                            pinnedFromSubfoldersQuery = orderedPinnedQuery.SmartOrderBy(request.OrderBy, request.IsOrderByDesc);
                        }
                        else
                        {
                            pinnedFromSubfoldersQuery = request.IsOrderByDesc
                                ? orderedPinnedQuery.ThenByDescending(a => a.DisplayName)
                                : orderedPinnedQuery.ThenBy(a => a.DisplayName);
                        }

                        var pinnedFromSubfoldersEntities = await pinnedFromSubfoldersQuery.ToListAsync();

                        // BATCH OPTIMIZATION: Get folder information for building paths
                        var folderIdsForPaths = pinnedFromSubfoldersEntities
                            .Select(a => a.FolderId.Value)
                            .Distinct()
                            .ToList();

                        var foldersForPaths = await _tenantUow.GetRepository<Folder>()
                            .Table(true)
                            .Where(f => folderIdsForPaths.Contains(f.Id))
                            .ToListAsync();

                        // Build folder path dictionary for O(1) lookup
                        var folderPathMap = new Dictionary<Guid, string>();

                        foreach (var folder in foldersForPaths)
                        {
                            // Build path by traversing up the hierarchy using materialized path
                            var pathSegments = new List<string> { folder.Name };

                            // Parse ancestor IDs from materialized path
                            if (!string.IsNullOrEmpty(folder.Path) && folder.Path != "/")
                            {
                                var ancestorIds = folder.Path
                                    .Split('/', StringSplitOptions.RemoveEmptyEntries)
                                    .Select(id => Guid.Parse(id))
                                    .ToList();

                                // Get ancestor folders in single batch query
                                if (ancestorIds.Any())
                                {
                                    var ancestors = await _tenantUow.GetRepository<Folder>()
                                        .Table(true)
                                        .Where(f => ancestorIds.Contains(f.Id))
                                        .OrderBy(f => f.Path.Length) // Order by depth
                                        .Select(f => f.Name)
                                        .ToListAsync();

                                    pathSegments.InsertRange(0, ancestors);
                                }
                            }

                            folderPathMap[folder.Id] = string.Join(" > ", pathSegments);
                        }

                        // Map to response DTOs with folder path information
                        response.PinnedFromSubfolders = pinnedFromSubfoldersEntities.Select(attachment =>
                        {
                            var attachmentResponse = _mapper.Map<AttachmentResponse>(attachment);

                            // Set folder path for visual distinction
                            if (attachment.FolderId.HasValue && folderPathMap.TryGetValue(attachment.FolderId.Value, out var folderPath))
                            {
                                attachmentResponse.FolderPath = folderPath;
                            }

                            return attachmentResponse;
                        }).ToList();

                        // Generate SAS URLs for pinned attachments from subfolders
                        foreach (var file in response.PinnedFromSubfolders)
                        {
                            var attachment = pinnedFromSubfoldersEntities.FirstOrDefault(a => a.Id == file.Id);
                            if (attachment != null && !string.IsNullOrEmpty(attachment.BlobPath))
                            {
                                // Generate DownloadUrl (with filename for download)
                                var (downloadResult, downloadUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                                    _settings.ContainerName,
                                    attachment.BlobPath,
                                    TimeSpan.FromHours(1),
                                    attachment.ContentType,
                                    attachment.OriginalFileName);

                                // Generate DisplayUrl (inline display)
                                var (displayResult, displayUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                                    _settings.ContainerName,
                                    attachment.BlobPath,
                                    TimeSpan.FromHours(1),
                                    attachment.ContentType,
                                    null);

                                if (downloadResult == SASResult.Successful)
                                {
                                    file.DownloadUrl = downloadUri.ToString();
                                }

                                if (displayResult == SASResult.Successful)
                                {
                                    file.DisplayUrl = displayUri.ToString();
                                }
                            }
                        }
                    }
                    else
                    {
                        // No subfolders exist
                        response.PinnedFromSubfolders = new List<AttachmentResponse>();
                    }
                }
                else
                {
                    // Not root level - don't populate pinned from subfolders
                    response.PinnedFromSubfolders = null;
                }

                // Generate download and display URLs for each file
                foreach (var file in response.Files)
                {
                    var attachment = files.FirstOrDefault(a => a.Id == file.Id);
                    if (attachment != null && !string.IsNullOrEmpty(attachment.BlobPath))
                    {
                        // Generate DownloadUrl (with filename for download)
                        var (downloadResult, downloadUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                            _settings.ContainerName,
                            attachment.BlobPath,
                            TimeSpan.FromHours(1),
                            attachment.ContentType,
                            attachment.OriginalFileName);

                        // Generate DisplayUrl (inline display)
                        var (displayResult, displayUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                            _settings.ContainerName,
                            attachment.BlobPath,
                            TimeSpan.FromHours(1),
                            attachment.ContentType,
                            null);

                        if (downloadResult == SASResult.Successful)
                        {
                            file.DownloadUrl = downloadUri.ToString();
                        }

                        if (displayResult == SASResult.Successful)
                        {
                            file.DisplayUrl = displayUri.ToString();
                        }
                    }
                }

                response.TotalPages = (int)Math.Ceiling((double)response.TotalFiles / request.Take);

                serviceResponse.Data = response;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting folder contents");
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        #endregion

        #region Update Folder

        public async Task<ServiceResponse<FolderResponse>> UpdateFolderAsync(Guid folderId, UpdateFolderRequest request)
        {
            var serviceResponse = new ServiceResponse<FolderResponse>();

            if (folderId == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new UpdateFolderRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                _logger.LogInformation("Updating folder: {FolderId}", folderId);

                var folder = await _tenantUow.GetRepository<Folder>()
                    .Table(false)
                    .FirstOrDefaultAsync(f => f.Id == folderId);

                if (folder == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FOLDER_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Check for duplicate name if name is being changed
                if (!string.IsNullOrEmpty(request.Name) && request.Name != folder.Name)
                {
                    var duplicateExists = await _tenantUow.GetRepository<Folder>()
                        .Table(true)
                        .AnyAsync(f => f.Name == request.Name
                                   && f.ParentFolderId == folder.ParentFolderId
                                   && f.ReferenceId == folder.ReferenceId
                                   && f.Module == folder.Module
                                   && f.Id != folderId);

                    if (duplicateExists)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FOLDER_ALREADY_EXISTS.ToString()));
                        return serviceResponse;
                    }

                    folder.Name = request.Name;
                }

                if (!string.IsNullOrEmpty(request.Color))
                {
                    folder.Color = request.Color;
                }

                if (request.ContentCategory != null)
                {
                    folder.ContentCategory = request.ContentCategory;
                }

                if (request.IsPinned.HasValue)
                {
                    folder.IsPinned = request.IsPinned.Value;
                }

                if (request.DisplayOrder.HasValue)
                {
                    folder.DisplayOrder = request.DisplayOrder.Value;
                }

                await _tenantUow.GetRepository<Folder>().UpdateAsync(folder);

                _logger.LogInformation("Folder updated successfully: {FolderId}", folderId);

                var folderResponse = _mapper.Map<FolderResponse>(folder);

                // Calculate stats
                var stats = await CalculateFolderStatsAsync(folder.Id);
                folderResponse.FileCount = stats.FileCount;
                folderResponse.SubfolderCount = stats.SubfolderCount;
                folderResponse.TotalSize = stats.TotalSize;

                serviceResponse.Data = folderResponse;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating folder: {FolderId}", folderId);
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        #endregion

        #region Delete Folder

        public async Task<ServiceResponse<bool>> DeleteFolderAsync(Guid folderId, bool deleteContents = false)
        {
            var serviceResponse = new ServiceResponse<bool>();

            if (folderId == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                _logger.LogInformation("Deleting folder: {FolderId}, DeleteContents: {DeleteContents}", folderId, deleteContents);

                var folder = await _tenantUow.GetRepository<Folder>()
                    .Table(false)
                    .FirstOrDefaultAsync(f => f.Id == folderId);

                if (folder == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FOLDER_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                if (deleteContents)
                {
                    // CASCADE DELETE: Delete all descendant folders and their attachments
                    var descendantPath = $"{folder.Path.TrimEnd('/')}/{folder.Id}";
                    var descendantFolders = await _tenantUow.GetRepository<Folder>()
                        .Table(false)
                        .Where(f => f.Path.StartsWith(descendantPath))
                        .ToListAsync();

                    // Soft delete all descendant folders
                    foreach (var descendant in descendantFolders)
                    {
                        await _tenantUow.GetRepository<Folder>().DeleteAsync(descendant);
                    }

                    // Delete all attachments in the folder and descendant folders
                    var descendantFolderIds = descendantFolders.Select(f => f.Id).ToList();
                    descendantFolderIds.Add(folderId);

                    var files = await _tenantUow.GetRepository<Domains.Attachment>()
                        .Table(false)
                        .Where(a => a.FolderId.HasValue && descendantFolderIds.Contains(a.FolderId.Value))
                        .ToListAsync();

                    foreach (var file in files)
                    {
                        await _tenantUow.GetRepository<Domains.Attachment>().DeleteAsync(file);
                    }

                    _logger.LogInformation("Cascade delete: Deleted {FolderCount} folders and {FileCount} files",
                        descendantFolders.Count, files.Count);
                }
                else
                {
                    // MOVE TO PARENT: Move subfolders and attachments to parent folder
                    var targetParentId = folder.ParentFolderId; // Will be null if folder is at root

                    // Move immediate child folders to the parent folder
                    var childFolders = await _tenantUow.GetRepository<Folder>()
                        .Table(false)
                        .Where(f => f.ParentFolderId == folderId)
                        .ToListAsync();

                    foreach (var childFolder in childFolders)
                    {
                        childFolder.ParentFolderId = targetParentId;
                        // Update path: remove current folder from path
                        childFolder.Path = folder.Path;
                        await _tenantUow.GetRepository<Folder>().UpdateAsync(childFolder);
                    }

                    // Move attachments to the parent folder
                    var files = await _tenantUow.GetRepository<Domains.Attachment>()
                        .Table(false)
                        .Where(a => a.FolderId == folderId)
                        .ToListAsync();

                    foreach (var file in files)
                    {
                        file.FolderId = targetParentId;
                        await _tenantUow.GetRepository<Domains.Attachment>().UpdateAsync(file);
                    }

                    _logger.LogInformation("Move to parent: Moved {FolderCount} folders and {FileCount} files to parent {ParentId}",
                        childFolders.Count, files.Count, targetParentId);
                }

                // Delete the folder itself
                await _tenantUow.GetRepository<Folder>().DeleteAsync(folder);

                _logger.LogInformation("Folder deleted successfully: {FolderId}", folderId);

                serviceResponse.Data = true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting folder: {FolderId}", folderId);
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        #endregion

        #region Move Folder

        public async Task<ServiceResponse<FolderResponse>> MoveFolderAsync(Guid folderId, MoveFolderRequest request)
        {
            var serviceResponse = new ServiceResponse<FolderResponse>();

            if (folderId == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            try
            {
                _logger.LogInformation("Moving folder: {FolderId} to Parent: {ParentFolderId}", folderId, request.TargetParentFolderId);

                var folder = await _tenantUow.GetRepository<Folder>()
                    .Table(false)
                    .FirstOrDefaultAsync(f => f.Id == folderId);

                if (folder == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FOLDER_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Cannot move to itself
                if (request.TargetParentFolderId == folderId)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FOLDER_CIRCULAR_REFERENCE.ToString()));
                    return serviceResponse;
                }

                // Calculate new path and validate depth
                string newPath = "/";
                int newDepth = 0;

                if (request.TargetParentFolderId.HasValue)
                {
                    var newParentFolder = await _tenantUow.GetRepository<Folder>()
                        .Table(true)
                        .FirstOrDefaultAsync(f => f.Id == request.TargetParentFolderId.Value);

                    if (newParentFolder == null)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FOLDER_PARENT_NOT_FOUND.ToString()));
                        return serviceResponse;
                    }

                    // Check if new parent is a descendant of this folder (circular reference)
                    var isDescendant = await IsDescendantOfAsync(newParentFolder.Id, folderId);
                    if (isDescendant)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FOLDER_CIRCULAR_REFERENCE.ToString()));
                        return serviceResponse;
                    }

                    // Calculate new depth
                    newDepth = newParentFolder.Path.Split('/', StringSplitOptions.RemoveEmptyEntries).Length;

                    // Check if move would exceed max depth
                    var currentSubtreeDepth = await GetSubtreeMaxDepthAsync(folder);
                    if (newDepth + currentSubtreeDepth >= _settings.MaxFolderDepth)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FOLDER_MAX_DEPTH_EXCEEDED.ToString()));
                        return serviceResponse;
                    }

                    // Enforce that moved folder must have the same ReferenceId, Module, and SubModule as parent
                    if (folder.ReferenceId != newParentFolder.ReferenceId)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest("Folder must have the same ReferenceId as its parent folder.", ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                        return serviceResponse;
                    }

                    if (folder.Module != newParentFolder.Module)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest("Folder must have the same Module as its parent folder.", ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                        return serviceResponse;
                    }

                    if (folder.SubModule != newParentFolder.SubModule)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest("Folder must have the same SubModule as its parent folder.", ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                        return serviceResponse;
                    }

                    newPath = $"{newParentFolder.Path.TrimEnd('/')}/{newParentFolder.Id}";
                }

                // Check for duplicate name at new location
                var duplicateExists = await _tenantUow.GetRepository<Folder>()
                    .Table(true)
                    .AnyAsync(f => f.Name == folder.Name
                               && f.ParentFolderId == request.TargetParentFolderId
                               && f.ReferenceId == folder.ReferenceId
                               && f.Module == folder.Module
                               && f.Id != folderId);

                if (duplicateExists)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FOLDER_ALREADY_EXISTS.ToString()));
                    return serviceResponse;
                }

                var oldPath = folder.Path;

                // Update folder
                folder.ParentFolderId = request.TargetParentFolderId;
                folder.Path = newPath;

                await _tenantUow.GetRepository<Folder>().UpdateAsync(folder);

                // Update paths for all descendants
                await UpdateDescendantPathsOptimizedAsync(folder.Id, oldPath, newPath);

                _logger.LogInformation("Folder moved successfully: {FolderId}", folderId);

                var folderResponse = _mapper.Map<FolderResponse>(folder);

                // Calculate stats
                var stats = await CalculateFolderStatsAsync(folder.Id);
                folderResponse.FileCount = stats.FileCount;
                folderResponse.SubfolderCount = stats.SubfolderCount;
                folderResponse.TotalSize = stats.TotalSize;

                serviceResponse.Data = folderResponse;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error moving folder: {FolderId}", folderId);
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        #endregion

        #region Get Breadcrumbs

        public async Task<ServiceResponse<List<BreadcrumbItem>>> GetBreadcrumbsAsync(Guid? folderId)
        {
            var serviceResponse = new ServiceResponse<List<BreadcrumbItem>>();

            try
            {
                if (!folderId.HasValue)
                {
                    serviceResponse.Data = new List<BreadcrumbItem>
                    {
                        new BreadcrumbItem { Id = null, Name = "Root", IsRoot = true }
                    };
                    return serviceResponse;
                }

                var folder = await _tenantUow.GetRepository<Folder>()
                    .Table(true)
                    .FirstOrDefaultAsync(f => f.Id == folderId.Value);

                if (folder == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FOLDER_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var breadcrumbs = await GetBreadcrumbsOptimizedAsync(folder);
                serviceResponse.Data = breadcrumbs;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting breadcrumbs for folder: {FolderId}", folderId);
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        #endregion

        #region Toggle Pin

        public async Task<ServiceResponse<FolderResponse>> ToggleFolderPinAsync(Guid folderId)
        {
            var serviceResponse = new ServiceResponse<FolderResponse>();

            if (folderId == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                _logger.LogInformation("Toggling star for folder: {FolderId}", folderId);

                var folder = await _tenantUow.GetRepository<Folder>()
                    .Table(false)
                    .FirstOrDefaultAsync(f => f.Id == folderId);

                if (folder == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FOLDER_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Check pin limit if trying to pin
                if (!folder.IsPinned)
                {
                    var pinnedCount = await _tenantUow.GetRepository<Folder>()
                        .Table(false)
                        .CountAsync(f => f.IsPinned && !f.IsDeleted);
                    
                    if (pinnedCount >= 10)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_PIN_LIMIT_EXCEEDED.ToString()));
                        return serviceResponse;
                    }
                }

                folder.IsPinned = !folder.IsPinned;

                await _tenantUow.GetRepository<Folder>().UpdateAsync(folder);

                _logger.LogInformation("Folder pin toggled successfully: {FolderId}, IsPinned: {IsPinned}", folderId, folder.IsPinned);

                var folderResponse = _mapper.Map<FolderResponse>(folder);

                // Calculate stats
                var stats = await CalculateFolderStatsAsync(folder.Id);
                folderResponse.FileCount = stats.FileCount;
                folderResponse.SubfolderCount = stats.SubfolderCount;
                folderResponse.TotalSize = stats.TotalSize;

                serviceResponse.Data = folderResponse;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error toggling star for folder: {FolderId}", folderId);
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        #endregion

        #region Helper Methods

        /// <summary>
        /// Recursively builds folder tree structure
        /// </summary>
        private List<FolderTreeNode> BuildFolderTree(
            List<Folder> allFolders,
            Guid? parentId,
            Dictionary<Guid, int> fileCountsMap,
            Dictionary<Guid, int> subfolderCountsMap,
            int currentDepth)
        {
            var nodes = new List<FolderTreeNode>();

            var childFolders = allFolders.Where(f => f.ParentFolderId == parentId).ToList();

            foreach (var folder in childFolders)
            {
                var node = _mapper.Map<FolderTreeNode>(folder);
                node.Level = currentDepth;

                if (fileCountsMap != null && fileCountsMap.TryGetValue(folder.Id, out var fileCount))
                {
                    node.FileCount = fileCount;
                }

                if (subfolderCountsMap != null && subfolderCountsMap.TryGetValue(folder.Id, out var subfolderCount))
                {
                    node.SubfolderCount = subfolderCount;
                }

                // Recursively build children
                node.Children = BuildFolderTree(allFolders, folder.Id, fileCountsMap, subfolderCountsMap, currentDepth + 1);

                nodes.Add(node);
            }

            return nodes;
        }

        /// <summary>
        /// Calculate folder statistics (file count, subfolder count, total size)
        /// </summary>
        private async Task<(int FileCount, int SubfolderCount, long TotalSize)> CalculateFolderStatsAsync(Guid folderId)
        {
            var fileStats = await _tenantUow.GetRepository<Domains.Attachment>()
                .Table(true)
                .Where(a => a.FolderId == folderId)
                .GroupBy(a => 1)
                .Select(g => new { Count = g.Count(), TotalSize = g.Sum(x => x.FileSize) })
                .FirstOrDefaultAsync();

            var subfolderCount = await _tenantUow.GetRepository<Folder>()
                .Table(true)
                .CountAsync(f => f.ParentFolderId == folderId);

            return (
                FileCount: fileStats?.Count ?? 0,
                SubfolderCount: subfolderCount,
                TotalSize: fileStats?.TotalSize ?? 0
            );
        }

        /// <summary>
        /// OPTIMIZED: Get breadcrumbs using single query with path parsing
        /// </summary>
        private async Task<List<BreadcrumbItem>> GetBreadcrumbsOptimizedAsync(Folder folder)
        {
            var breadcrumbs = new List<BreadcrumbItem>
            {
                new BreadcrumbItem { Id = null, Name = "Root", IsRoot = true }
            };

            if (string.IsNullOrEmpty(folder.Path) || folder.Path == "/")
            {
                breadcrumbs.Add(new BreadcrumbItem { Id = folder.Id, Name = folder.Name, IsRoot = false });
                return breadcrumbs;
            }

            // Parse ancestor IDs from path
            var ancestorIds = folder.Path
                .Split('/', StringSplitOptions.RemoveEmptyEntries)
                .Select(id => Guid.Parse(id))
                .ToList();

            if (ancestorIds.Any())
            {
                // Single query to get all ancestors
                var ancestors = await _tenantUow.GetRepository<Folder>()
                    .Table(true)
                    .Where(f => ancestorIds.Contains(f.Id))
                    .OrderBy(f => f.Path)
                    .Select(f => new BreadcrumbItem { Id = f.Id, Name = f.Name, IsRoot = false })
                    .ToListAsync();

                breadcrumbs.AddRange(ancestors);
            }

            // Add current folder
            breadcrumbs.Add(new BreadcrumbItem { Id = folder.Id, Name = folder.Name, IsRoot = false });

            return breadcrumbs;
        }

        /// <summary>
        /// Check if a folder is a descendant of another folder
        /// </summary>
        private async Task<bool> IsDescendantOfAsync(Guid folderId, Guid potentialAncestorId)
        {
            var folder = await _tenantUow.GetRepository<Folder>()
                .Table(true)
                .FirstOrDefaultAsync(f => f.Id == folderId);

            if (folder == null)
                return false;

            // Check if potentialAncestorId exists in the path
            var ancestorPath = $"/{potentialAncestorId}";
            return folder.Path.Contains(ancestorPath);
        }

        /// <summary>
        /// Get maximum depth of subtree rooted at folder
        /// </summary>
        private async Task<int> GetSubtreeMaxDepthAsync(Folder folder)
        {
            var descendantPath = $"{folder.Path.TrimEnd('/')}/{folder.Id}";

            var maxDepthFolder = await _tenantUow.GetRepository<Folder>()
                .Table(true)
                .Where(f => f.Path.StartsWith(descendantPath))
                .OrderByDescending(f => f.Path.Length)
                .FirstOrDefaultAsync();

            if (maxDepthFolder == null)
                return 1; // Just the folder itself

            var maxDepth = maxDepthFolder.Path.Split('/', StringSplitOptions.RemoveEmptyEntries).Length;
            var currentDepth = folder.Path.Split('/', StringSplitOptions.RemoveEmptyEntries).Length;

            return maxDepth - currentDepth + 1;
        }

        /// <summary>
        /// OPTIMIZED: Update paths for all descendants in a single batch operation
        /// </summary>
        private async Task UpdateDescendantPathsOptimizedAsync(Guid folderId, string oldPath, string newPath)
        {
            var oldDescendantPath = $"{oldPath.TrimEnd('/')}/{folderId}";
            var newDescendantPath = $"{newPath.TrimEnd('/')}/{folderId}";

            var descendants = await _tenantUow.GetRepository<Folder>()
                .Table(false)
                .Where(f => f.Path.StartsWith(oldDescendantPath))
                .ToListAsync();

            foreach (var descendant in descendants)
            {
                descendant.Path = descendant.Path.Replace(oldDescendantPath, newDescendantPath);
                await _tenantUow.GetRepository<Folder>().UpdateAsync(descendant);
            }
        }

        #endregion
    }
}
