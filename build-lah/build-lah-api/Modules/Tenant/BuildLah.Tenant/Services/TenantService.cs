using AutoMapper;
using BuildLah.Attachment.Dtos;
using BuildLah.Attachment.Models;
using BuildLah.BaseUser.Services;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Data.Core;
using BuildLah.StorageServices.Models;
using BuildLah.StorageServices.Services;
using BuildLah.Tenant.Domains;
using BuildLah.Tenant.Dtos;
using BuildLah.Tenant.Models;
using BuildLah.Library.Extensions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Tenant.Services
{
    public class TenantService : ITenantService
    {
        private readonly IErrorMessages _errorMessages;
        private readonly ITenantBaseUserService<TenantUser, TenantRole> _baseUserService;
        private readonly IMapper _mapper;
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly AttachmentSettings _attachmentSettings;
        private readonly IStorageService _storageService;
        public TenantService(
            IErrorMessages errorMessages,
            ITenantBaseUserService<TenantUser, TenantRole> baseUserService,
            IMapper mapper,
            ITenantUnitOfWork tenantUow,
             IOptionsMonitor<AttachmentSettings> attachmentSettings,
            IStorageService storageService
            )
        {
            _errorMessages = errorMessages;
            _baseUserService = baseUserService;
            _mapper = mapper;
            _tenantUow = tenantUow;
            _attachmentSettings = attachmentSettings.CurrentValue;
            _storageService = storageService;
        }

        public async Task<ServiceResponse<UserProfileResponse>> GetUserProfileByIdAsync(string userId)
        {
            var serviceResponse = new ServiceResponse<UserProfileResponse>();

            if (string.IsNullOrEmpty(userId) || !Guid.TryParse(userId, out Guid userGuid))
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_INVALID_USER_ID.ToString()));
                return serviceResponse;
            }

            var user = await _baseUserService.GetUserByIdAsync(userGuid);
            var company = await _tenantUow.GetRepository<CompanyProfile>()
                .Table(true)
                .FirstOrDefaultAsync();

            if (user == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_USER_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            var userProfile = _mapper.Map<UserProfileResponse>(user);
            userProfile.CompanyName = company?.CompanyName;

            if (user.ProfileAttachmentId != null)
            {
                var attachment = await _tenantUow.GetRepository<Attachment.Domains.Attachment>().Table(true).FirstOrDefaultAsync(e => e.Id == user.ProfileAttachmentId);

                if (attachment != null)
                {
                    var (displayResult, displayUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                        _attachmentSettings.ContainerName,
                        attachment.BlobPath,
                        TimeSpan.FromHours(1),
                        attachment.ContentType,
                        null); // No filename = inline display

                    if (displayResult == SASResult.Successful)
                    {
                        userProfile.ProfileAttachmentUrl = displayUri.ToString();
                    }
                }
            }

            serviceResponse.Data = userProfile;

            return serviceResponse;
        }

        public async Task<ServiceResponse<UserProfileResponse>> UpdateUserProfileAsync(string userId, UpdateUserProfileRequest request)
        {
            var serviceResponse = new ServiceResponse<UserProfileResponse>();

            if (string.IsNullOrEmpty(userId) || !Guid.TryParse(userId, out Guid userGuid))
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_INVALID_USER_ID.ToString()));
                return serviceResponse;
            }

            try
            {
                var userProfile = await _tenantUow.GetRepository<TenantUser>().Table(false).FirstOrDefaultAsync(e => e.Id == userGuid);

                if (userProfile == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_USER_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Update fields
                userProfile.FullName = request.FullName;
                userProfile.PhoneNumber = request.PhoneNumber;

                if (request.IdentityNo != null)
                {
                    userProfile.IdentityNo = request.IdentityNo;
                }

                if (request.ProfileAttachmentId != null)
                {
                    userProfile.ProfileAttachmentId = request.ProfileAttachmentId;
                }

                await _tenantUow.GetRepository<TenantUser>().UpdateAsync(userProfile);


                var response = _mapper.Map<UserProfileResponse>(userProfile);

                serviceResponse.Data = response;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<UserDropdownResponse[]>> GetAllUsersAsync()
        {
            var serviceResponse = new ServiceResponse<UserDropdownResponse[]>();
            var adminRoleName = RoleSystemName.Admin.GetDisplayName();

            var users = await _tenantUow.GetRepository<Domains.TenantUser>()
                .Table(true)
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .ToListAsync();

            var userDropdowns = users.Select(u => new UserDropdownResponse
            {
                Id = u.Id,
                FullName = u.FullName,
                IsAdmin = u.UserRoles.Any(ur => ur.Role != null && ur.Role.Name == adminRoleName)
            }).ToArray();
            serviceResponse.Data = userDropdowns;
            return serviceResponse;
        }

        public async Task<ServiceResponse<List<SearchUsersResponse>>> SearchUsersAsync(SearchUsersRequest request)
        {
            var serviceResponse = new ServiceResponse<List<SearchUsersResponse>>();

            try
            {
                var query = _tenantUow.GetRepository<Domains.TenantUser>().Table(true);

                // Apply search filter if search term is provided
                if (!string.IsNullOrWhiteSpace(request.SearchTerm))
                {
                    var searchTerm = request.SearchTerm.ToLower();
                    query = query.Where(u =>
                        u.FullName.ToLower().Contains(searchTerm) ||
                        u.Email.ToLower().Contains(searchTerm) ||
                        (u.PhoneNumber != null && u.PhoneNumber.Contains(searchTerm))
                    );
                }

                // Apply limit
                var maxResults = request.MaxResults > 0 && request.MaxResults <= 50
                    ? request.MaxResults
                    : 10;

                var users = await query
                    .OrderBy(u => u.FullName)
                    .Take(maxResults)
                    .ToListAsync();

                var userResponses = _mapper.Map<List<SearchUsersResponse>>(users);
                serviceResponse.Data = userResponses;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<CompanyProfileResponse>> GetCompanyProfileAsync()
        {
            var serviceResponse = new ServiceResponse<CompanyProfileResponse>();

            try
            {
                var companyProfile = await _tenantUow.GetRepository<CompanyProfile>()
                    .Table(true)
                    .Include(cp => cp.LogoAttachment)
                    .FirstOrDefaultAsync();

                if (companyProfile == null)
                {
                    // Return empty response if no profile exists yet
                    serviceResponse.Data = new CompanyProfileResponse();
                    return serviceResponse;
                }

                string? displayUrl = null;

                if (companyProfile.LogoAttachment?.BlobPath != null)
                {
                    var (displayResult, displayUri) = await _storageService.DownloadBlobWithAccountSASAsync(
                        _attachmentSettings.ContainerName,
                        companyProfile.LogoAttachment.BlobPath,
                        TimeSpan.FromHours(1),
                        companyProfile.LogoAttachment.ContentType,
                        null); // No filename = inline display

                    if (displayResult == SASResult.Successful)
                    {
                        displayUrl = displayUri.ToString();
                    }
                }                

                var response = new CompanyProfileResponse
                {
                    Id = companyProfile.Id,
                    LogoAttachmentId = companyProfile.LogoAttachmentId,
                    LogoUrl = displayUrl,
                    CompanyName = companyProfile.CompanyName,
                    CompanyRegistrationNumber = companyProfile.CompanyRegistrationNumber,
                    EmailAddress = companyProfile.EmailAddress,
                    ContactNumber = companyProfile.ContactNumber,
                    CompanyAddress = companyProfile.CompanyAddress,
                    Currency = companyProfile.Currency
                };

                serviceResponse.Data = response;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<CompanyProfileResponse>> UpdateCompanyProfileAsync(UpdateCompanyProfileRequest request)
        {
            var serviceResponse = new ServiceResponse<CompanyProfileResponse>();

            try
            {
                var companyProfileRepo = _tenantUow.GetRepository<CompanyProfile>();
                var companyProfile = await companyProfileRepo.Table(false).FirstOrDefaultAsync();

                if (companyProfile == null)
                {
                    // Create new company profile
                    companyProfile = new CompanyProfile
                    {
                        Id = Guid.NewGuid(),
                        CreatedAt = DateTime.UtcNow
                    };
                }

                // Update fields
                companyProfile.LogoAttachmentId = request.LogoAttachmentId;
                companyProfile.CompanyName = request.CompanyName;
                companyProfile.CompanyRegistrationNumber = request.CompanyRegistrationNumber;
                companyProfile.EmailAddress = request.EmailAddress;
                companyProfile.ContactNumber = request.ContactNumber;
                companyProfile.CompanyAddress = request.CompanyAddress;
                companyProfile.Currency = request.Currency;
                companyProfile.ModifiedAt = DateTime.UtcNow;

                if (companyProfile.CreatedAt == default)
                {
                    companyProfile.CreatedAt = DateTime.UtcNow;
                }

                // Save or update
                if (await companyProfileRepo.Table(false).AnyAsync(cp => cp.Id == companyProfile.Id))
                {
                    companyProfileRepo.Update(companyProfile);
                }
                else
                {
                    await companyProfileRepo.InsertAsync(companyProfile);
                }

                await _tenantUow.SaveChangesAsync();

                // Reload with logo attachment
                companyProfile = await companyProfileRepo.Table(true)
                    .Include(cp => cp.LogoAttachment)
                    .FirstOrDefaultAsync(cp => cp.Id == companyProfile.Id);

                var response = new CompanyProfileResponse
                {
                    Id = companyProfile.Id,
                    LogoAttachmentId = companyProfile.LogoAttachmentId,
                    LogoUrl = companyProfile.LogoAttachment?.BlobPath,
                    CompanyName = companyProfile.CompanyName,
                    CompanyRegistrationNumber = companyProfile.CompanyRegistrationNumber,
                    EmailAddress = companyProfile.EmailAddress,
                    ContactNumber = companyProfile.ContactNumber,
                    CompanyAddress = companyProfile.CompanyAddress,
                    Currency = companyProfile.Currency
                };

                serviceResponse.Data = response;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }
    }
}
