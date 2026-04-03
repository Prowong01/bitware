using AutoMapper;
using BuildLah.Attachment.Dtos;
using BuildLah.Attachment.Dtos.Validators;
using BuildLah.Attachment.Models;
using BuildLah.Attachment.Validators;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Data.Core;
using BuildLah.StorageServices.Services;
using BuildLah.StorageServices.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using System.Text.RegularExpressions;

namespace BuildLah.Attachment.Services
{
    public class AttachmentService : IAttachmentService
    {
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IErrorMessages _errorMessages;
        private readonly IMapper _mapper;
        private readonly AttachmentSettings _attachmentSettings;
        private readonly IStorageService _storageService;

        public AttachmentService(
            ITenantUnitOfWork tenantUow,
            IErrorMessages errorMessages,
            IMapper mapper,
            IOptionsMonitor<AttachmentSettings> attachmentSettings,
            IStorageService storageService)
        {
            _tenantUow = tenantUow;
            _errorMessages = errorMessages;
            _mapper = mapper;
            _attachmentSettings = attachmentSettings.CurrentValue;
            _storageService = storageService;
        }

        public async Task<ServiceResponse<AttachmentResponse>> CreateAttachmentAsync(CreateAttachmentRequest request, string tenantId, string userId, string userFullName)
        {
            var serviceResponse = new ServiceResponse<AttachmentResponse>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new CreateAttachmentRequestValidator(_attachmentSettings).ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                // Validate FolderId if provided
                if (request.FolderId.HasValue)
                {
                    var folderExists = await _tenantUow.GetRepository<Domains.Folder>()
                        .Table(true)
                        .AnyAsync(f => f.Id == request.FolderId.Value);

                    if (!folderExists)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FOLDER_NOT_FOUND.ToString()));
                        return serviceResponse;
                    }
                }

                // Generate better filename with timestamp and sanitization
                var fileExtension = Path.GetExtension(request.File.FileName);
                var originalFileName = Path.GetFileNameWithoutExtension(request.File.FileName);
                var sanitizedOriginalName = SanitizeFileName(originalFileName);
                var timestamp = DateTime.UtcNow.ToString("yyyyMMdd_HHmmss");
                var uniqueFileName = $"{Guid.NewGuid()}_{timestamp}_{sanitizedOriginalName}{fileExtension}";

                // Generate blob path: {BasePath}/{TenantId}/{Module}/{SubModule}/{UniqueFileName}
                var subModuleFolder = request.SubModule.HasValue ? $"/{request.SubModule}" : "";
                var blobPath = $"{_attachmentSettings.BasePath}/{tenantId}/{request.Module}{subModuleFolder}/{uniqueFileName}";

                // Upload to Azure Storage using IStorageService
                using (var stream = request.File.OpenReadStream())
                {
                    var uploadResult = await _storageService.UploadContentBlobAsync(
                        _attachmentSettings.ContainerName,
                        blobPath,
                        stream,
                        request.File.ContentType);

                    if (uploadResult != UploadResult.Successful)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest($"File upload failed: {uploadResult}"));
                        return serviceResponse;
                    }
                }

                // Create attachment entity
                var attachment = _mapper.Map<Domains.Attachment>(request);
                var userGuid = Guid.Parse(userId);
                attachment.CreatedBy = userGuid;
                attachment.CreatedByName = userFullName;
                attachment.DisplayName = request.File.FileName;
                attachment.FileName = uniqueFileName;
                attachment.OriginalFileName = request.File.FileName; // Store original filename for display
                attachment.FileSize = request.File.Length;
                attachment.ContentType = request.File.ContentType;
                attachment.BlobPath = blobPath; // Store for easier deletion and access

                // Determine content category if not provided
                if (string.IsNullOrEmpty(attachment.ContentCategory))
                {
                    attachment.ContentCategory = DetermineCollectionByContentType(request.File.ContentType);
                }

                // Save to database (URLs will be generated on-the-fly)
                await _tenantUow.GetRepository<Domains.Attachment>().InsertAsync(attachment);

                var attachmentResponse = _mapper.Map<AttachmentResponse>(attachment);

                // Generate both SAS URLs for the response (not stored in database)
                var (downloadResult, downloadUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                    _attachmentSettings.ContainerName,
                    blobPath,
                    TimeSpan.FromHours(1),
                    attachment.ContentType,
                    attachment.OriginalFileName); // Forces download with filename

                var (displayResult, displayUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                    _attachmentSettings.ContainerName,
                    blobPath,
                    TimeSpan.FromHours(1),
                    attachment.ContentType,
                    null); // No filename = inline display

                if (downloadResult == SASResult.Successful)
                {
                    attachmentResponse.DownloadUrl = downloadUri.ToString();
                }

                if (displayResult == SASResult.Successful)
                {
                    attachmentResponse.DisplayUrl = displayUri.ToString();
                }

                serviceResponse.Data = attachmentResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<bool>> DeleteAttachmentAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<bool>();

            if (id == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                var existingAttachment = await _tenantUow.GetRepository<Domains.Attachment>()
                    .Table(false)
                    .FirstOrDefaultAsync(a => a.Id == id);

                if (existingAttachment == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ATTACHMENT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Soft delete the attachment in database
                await _tenantUow.GetRepository<Domains.Attachment>().DeleteAsync(existingAttachment);

                // Delete from blob storage if BlobPath exists
                if (!string.IsNullOrEmpty(existingAttachment.BlobPath))
                {
                    await _storageService.DeleteBlobsAsync(_attachmentSettings.ContainerName, existingAttachment.BlobPath);
                }

                serviceResponse.Data = true;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<BulkDeleteAttachmentsResponse>> BulkDeleteAttachmentsAsync(BulkDeleteAttachmentsRequest request)
        {
            var serviceResponse = new ServiceResponse<BulkDeleteAttachmentsResponse>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new BulkDeleteAttachmentsRequestValidator(_attachmentSettings).ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            var bulkResponse = new BulkDeleteAttachmentsResponse
            {
                TotalAttachments = request.AttachmentIds.Count,
                Results = new List<BulkDeleteResult>()
            };

            try
            {
                // Process each attachment deletion independently
                foreach (var attachmentId in request.AttachmentIds)
                {
                    var result = new BulkDeleteResult
                    {
                        AttachmentId = attachmentId,
                        Success = false
                    };

                    try
                    {
                        // Use existing DeleteAttachmentAsync for each attachment
                        var deleteResponse = await DeleteAttachmentAsync(attachmentId);

                        if (deleteResponse.Result == Commons.Result.Succeeded)
                        {
                            result.Success = true;
                            bulkResponse.SuccessCount++;
                        }
                        else
                        {
                            result.Success = false;
                            result.ErrorMessage = deleteResponse.Error?.Messages?.FirstOrDefault()?.Message ?? "Delete failed";
                            bulkResponse.FailureCount++;
                        }
                    }
                    catch (Exception ex)
                    {
                        result.Success = false;
                        result.ErrorMessage = $"Exception: {ex.Message}";
                        bulkResponse.FailureCount++;
                    }

                    bulkResponse.Results.Add(result);
                }

                serviceResponse.Data = bulkResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<List<AttachmentResponse>>> GetAttachmentListAsync(GetAttachmentListRequest request)
        {
            var serviceResponse = new ServiceResponse<List<AttachmentResponse>>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new GetAttachmentListRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                var query = _tenantUow.GetRepository<Domains.Attachment>()
                    .Table(true)
                    .Where(a => a.ReferenceId == request.ReferenceId && a.Module == request.Module);

                if (request.SubModule.HasValue)
                {
                    query = query.Where(a => a.SubModule == request.SubModule);
                }

                var attachments = await query
                    .OrderByDescending(a => a.IsPinned)  // Pinned items first
                    .ThenByDescending(a => a.CreatedAt)
                    .ToListAsync();

                var attachmentResponses = _mapper.Map<List<AttachmentResponse>>(attachments);

                // Generate fresh SAS URLs for each attachment for secure access
                foreach (var (attachment, response) in attachments.Zip(attachmentResponses))
                {
                    if (!string.IsNullOrEmpty(attachment.BlobPath))
                    {
                        // Generate DownloadUrl (with filename for download)
                        var (downloadResult, downloadUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                            _attachmentSettings.ContainerName,
                            attachment.BlobPath,
                            TimeSpan.FromHours(1), // 1-hour access for list view
                            attachment.ContentType,
                            attachment.OriginalFileName); // Forces download with filename

                        // Generate DisplayUrl (inline display)
                        var (displayResult, displayUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                            _attachmentSettings.ContainerName,
                            attachment.BlobPath,
                            TimeSpan.FromHours(1),
                            attachment.ContentType,
                            null); // No filename = inline display

                        if (downloadResult == SASResult.Successful)
                        {
                            response.DownloadUrl = downloadUri.ToString();
                        }

                        if (displayResult == SASResult.Successful)
                        {
                            response.DisplayUrl = displayUri.ToString();
                        }
                    }
                }

                serviceResponse.Data = attachmentResponses;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<BulkAttachmentsResponse>> CreateBulkAttachmentsAsync(CreateBulkAttachmentsRequest request, string tenantId, string userId, string userFullName)
        {
            var serviceResponse = new ServiceResponse<BulkAttachmentsResponse>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new CreateBulkAttachmentsRequestValidator(_attachmentSettings).ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            var bulkResponse = new BulkAttachmentsResponse
            {
                TotalFiles = request.Files.Count,
                Results = new List<BulkAttachmentResult>()
            };

            try
            {
                // Process each file independently
                foreach (var file in request.Files)
                {
                    var result = new BulkAttachmentResult
                    {
                        FileName = file.FileName,
                        Success = false
                    };

                    try
                    {
                        // Create individual request for each file
                        var individualRequest = new CreateAttachmentRequest
                        {
                            File = file,
                            ReferenceId = request.ReferenceId,
                            Module = request.Module,
                            SubModule = request.SubModule,
                            ContentCategory = request.ContentCategory,
                            FolderId = request.FolderId
                        };

                        // Use existing CreateAttachmentAsync for each file
                        var uploadResponse = await CreateAttachmentAsync(individualRequest, tenantId, userId, userFullName);

                        if (uploadResponse.Result == Commons.Result.Succeeded)
                        {
                            result.Success = true;
                            result.Data = uploadResponse.Data;
                            bulkResponse.SuccessCount++;
                        }
                        else
                        {
                            result.Success = false;
                            result.ErrorMessage = uploadResponse.Error?.Messages?.FirstOrDefault()?.Message ?? "Upload failed";
                            bulkResponse.FailureCount++;
                        }
                    }
                    catch (Exception ex)
                    {
                        result.Success = false;
                        result.ErrorMessage = $"Exception: {ex.Message}";
                        bulkResponse.FailureCount++;
                    }

                    bulkResponse.Results.Add(result);
                }

                serviceResponse.Data = bulkResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<AttachmentResponse>> GetAttachmentByIdAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<AttachmentResponse>();

            if (id == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                var attachment = await _tenantUow.GetRepository<Domains.Attachment>()
                    .Table(true)
                    .FirstOrDefaultAsync(a => a.Id == id);

                if (attachment == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ATTACHMENT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var attachmentResponse = _mapper.Map<AttachmentResponse>(attachment);

                if (!string.IsNullOrEmpty(attachment.BlobPath))
                {
                    // Generate DownloadUrl (with filename for download)
                    var (downloadResult, downloadUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                        _attachmentSettings.ContainerName,
                        attachment.BlobPath,
                        TimeSpan.FromHours(1), // 1-hour access
                        attachment.ContentType,
                        attachment.OriginalFileName); // Forces download with filename

                    // Generate DisplayUrl (inline display)
                    var (displayResult, displayUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                        _attachmentSettings.ContainerName,
                        attachment.BlobPath,
                        TimeSpan.FromHours(1),
                        attachment.ContentType,
                        null); // No filename = inline display

                    if (downloadResult == SASResult.Successful)
                    {
                        attachmentResponse.DownloadUrl = downloadUri.ToString();
                    }

                    if (displayResult == SASResult.Successful)
                    {
                        attachmentResponse.DisplayUrl = displayUri.ToString();
                    }
                }

                serviceResponse.Data = attachmentResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<AttachmentResponse>> MoveAttachmentAsync(Guid attachmentId, Guid? newFolderId)
        {
            var serviceResponse = new ServiceResponse<AttachmentResponse>();

            if (attachmentId == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                var attachment = await _tenantUow.GetRepository<Domains.Attachment>()
                    .Table(false)
                    .FirstOrDefaultAsync(a => a.Id == attachmentId);

                if (attachment == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ATTACHMENT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Validate new folder if provided
                if (newFolderId.HasValue)
                {
                    var folderExists = await _tenantUow.GetRepository<Domains.Folder>()
                        .Table(true)
                        .AnyAsync(f => f.Id == newFolderId.Value);

                    if (!folderExists)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FOLDER_NOT_FOUND.ToString()));
                        return serviceResponse;
                    }
                }

                attachment.FolderId = newFolderId;
                await _tenantUow.GetRepository<Domains.Attachment>().UpdateAsync(attachment);

                var attachmentResponse = _mapper.Map<AttachmentResponse>(attachment);

                // Generate SAS URLs
                if (!string.IsNullOrEmpty(attachment.BlobPath))
                {
                    var (downloadResult, downloadUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                        _attachmentSettings.ContainerName,
                        attachment.BlobPath,
                        TimeSpan.FromHours(1),
                        attachment.ContentType,
                        attachment.OriginalFileName);

                    var (displayResult, displayUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                        _attachmentSettings.ContainerName,
                        attachment.BlobPath,
                        TimeSpan.FromHours(1),
                        attachment.ContentType,
                        null);

                    if (downloadResult == SASResult.Successful)
                    {
                        attachmentResponse.DownloadUrl = downloadUri.ToString();
                    }

                    if (displayResult == SASResult.Successful)
                    {
                        attachmentResponse.DisplayUrl = displayUri.ToString();
                    }
                }

                serviceResponse.Data = attachmentResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<BulkMoveAttachmentsResponse>> BulkMoveAttachmentsAsync(BulkMoveAttachmentsRequest request)
        {
            var serviceResponse = new ServiceResponse<BulkMoveAttachmentsResponse>();

            if (request == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString()));
                return serviceResponse;
            }

            var validationResult = await new BulkMoveAttachmentsRequestValidator(_attachmentSettings).ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            var bulkResponse = new BulkMoveAttachmentsResponse
            {
                TotalAttachments = request.AttachmentIds.Count,
                Results = new List<BulkMoveResult>()
            };

            try
            {
                // Validate folder once if provided
                if (request.NewFolderId.HasValue)
                {
                    var folderExists = await _tenantUow.GetRepository<Domains.Folder>()
                        .Table(true)
                        .AnyAsync(f => f.Id == request.NewFolderId.Value);

                    if (!folderExists)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_FOLDER_NOT_FOUND.ToString()));
                        return serviceResponse;
                    }
                }

                // Process each attachment
                foreach (var attachmentId in request.AttachmentIds)
                {
                    var result = new BulkMoveResult
                    {
                        AttachmentId = attachmentId,
                        Success = false
                    };

                    try
                    {
                        var moveResponse = await MoveAttachmentAsync(attachmentId, request.NewFolderId);

                        if (moveResponse.Result == Commons.Result.Succeeded)
                        {
                            result.Success = true;
                            bulkResponse.SuccessCount++;
                        }
                        else
                        {
                            result.Success = false;
                            result.ErrorMessage = moveResponse.Error?.Messages?.FirstOrDefault()?.Message ?? "Move failed";
                            bulkResponse.FailureCount++;
                        }
                    }
                    catch (Exception ex)
                    {
                        result.Success = false;
                        result.ErrorMessage = $"Exception: {ex.Message}";
                        bulkResponse.FailureCount++;
                    }

                    bulkResponse.Results.Add(result);
                }

                serviceResponse.Data = bulkResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<AttachmentResponse>> ToggleAttachmentPinAsync(Guid attachmentId)
        {
            var serviceResponse = new ServiceResponse<AttachmentResponse>();

            if (attachmentId == Guid.Empty)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ID_REQ.ToString()));
                return serviceResponse;
            }

            try
            {
                var attachment = await _tenantUow.GetRepository<Domains.Attachment>()
                    .Table(false)
                    .FirstOrDefaultAsync(a => a.Id == attachmentId);

                if (attachment == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ATTACHMENT_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Check pin limit if trying to pin
                if (!attachment.IsPinned)
                {
                    var pinnedCount = await _tenantUow.GetRepository<Domains.Attachment>()
                        .Table(false)
                        .CountAsync(a => a.IsPinned && !a.IsDeleted);
                    
                    if (pinnedCount >= 10)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_PIN_LIMIT_EXCEEDED.ToString()));
                        return serviceResponse;
                    }
                }

                attachment.IsPinned = !attachment.IsPinned;
                await _tenantUow.GetRepository<Domains.Attachment>().UpdateAsync(attachment);

                var attachmentResponse = _mapper.Map<AttachmentResponse>(attachment);

                // Generate SAS URLs
                if (!string.IsNullOrEmpty(attachment.BlobPath))
                {
                    var (downloadResult, downloadUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                        _attachmentSettings.ContainerName,
                        attachment.BlobPath,
                        TimeSpan.FromHours(1),
                        attachment.ContentType,
                        attachment.OriginalFileName);

                    var (displayResult, displayUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                        _attachmentSettings.ContainerName,
                        attachment.BlobPath,
                        TimeSpan.FromHours(1),
                        attachment.ContentType,
                        null);

                    if (downloadResult == SASResult.Successful)
                    {
                        attachmentResponse.DownloadUrl = downloadUri.ToString();
                    }

                    if (displayResult == SASResult.Successful)
                    {
                        attachmentResponse.DisplayUrl = displayUri.ToString();
                    }
                }

                serviceResponse.Data = attachmentResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<bool>> RenameAttachmentAsync(Guid id, string newDisplayName)
        {
            var serviceResponse = new ServiceResponse<bool>();

            var attachment = await _tenantUow.GetRepository<Domains.Attachment>()
                .Table(false)
                .FirstOrDefaultAsync(a => a.Id == id);

            if (attachment == null) {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ATTACHMENT_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            attachment.DisplayName = newDisplayName;

            await _tenantUow.GetRepository<Domains.Attachment>().UpdateAsync(attachment);

            serviceResponse.Data = true;

            return serviceResponse;
        }

        #region Private Helper Methods

        /// <summary>
        /// Sanitizes filename to be storage-safe while keeping it readable
        /// </summary>
        private string SanitizeFileName(string fileName)
        {
            if (string.IsNullOrEmpty(fileName))
                return "file";

            // Replace invalid characters with underscore
            var invalidChars = Path.GetInvalidFileNameChars();
            var sanitized = fileName;

            foreach (var invalidChar in invalidChars)
            {
                sanitized = sanitized.Replace(invalidChar, '_');
            }

            // Replace spaces and some special characters for better URL compatibility
            sanitized = sanitized.Replace(' ', '_')
                                .Replace('(', '_')
                                .Replace(')', '_')
                                .Replace('[', '_')
                                .Replace(']', '_');

            // Remove multiple consecutive underscores and trim
            sanitized = Regex.Replace(sanitized, "_+", "_").Trim('_');

            // Ensure reasonable length
            if (sanitized.Length > 50)
                sanitized = sanitized.Substring(0, 50).TrimEnd('_');

            return string.IsNullOrEmpty(sanitized) ? "file" : sanitized;
        }

        /// <summary>
        /// Determines collection name based on content type if not explicitly provided
        /// This provides a generic fallback mechanism for attachment categorization
        /// </summary>
        private static string DetermineCollectionByContentType(string contentType)
        {
            // Default generic categorization - can be overridden by explicit ContentCategory
            return contentType?.StartsWith("image/", StringComparison.OrdinalIgnoreCase) == true
                ? ContentCategoryType.Photos.ToString()
                : ContentCategoryType.Documents.ToString();
        }

        #endregion
    }
}