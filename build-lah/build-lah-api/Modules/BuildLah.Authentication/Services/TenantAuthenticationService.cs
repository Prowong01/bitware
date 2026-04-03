using AutoMapper;
using BuildLah.Authentication.Dtos;
using BuildLah.Authentication.Dtos.Validators;
using BuildLah.AzureDatabaseService.Models;
using BuildLah.AzureDatabaseService.Services;
using BuildLah.AzureTableStorage.Entities;
using BuildLah.AzureTableStorage.Services;
using BuildLah.BaseDevice.Models;
using BuildLah.BaseDevice.Services;
using BuildLah.BaseUser.Models;
using BuildLah.BaseUser.Services;
using BuildLah.CacheServices.Models;
using BuildLah.CacheServices.Services;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Data.Core;
using BuildLah.EfCore;
using BuildLah.EmailServices.Models;
using BuildLah.EmailServices.Services;
using BuildLah.Jwt.Models;
using BuildLah.Jwt.Services;
using BuildLah.Library.Constants;
using BuildLah.Library.Extensions;
using BuildLah.Library.Helper;
using BuildLah.Product.Domains;
using BuildLah.Subscription.Domains;
using BuildLah.Subscription.Dtos;
using BuildLah.Subscription.Models;
using BuildLah.Subscription.Services;
using BuildLah.Tenant.Domains;
using BuildLah.Tenant.Models;
using BuildLah.User.Domains;
using Hangfire;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Identity;
using Microsoft.Azure.Documents;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Authentication.Services
{
    public class TenantAuthenticationService : ITenantAuthenticationService
    {
        private readonly bool _IsSingleDeviceLogin;
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IMasterUnitOfWork _masterUow;
        private readonly IErrorMessages _errorMessages;
        private readonly ITenantBaseUserService<TenantUser, TenantRole> _baseUserService;
        private readonly IBaseDeviceService<TenantDevice> _baseDeviceService;
        private readonly IJwtService _jwtService;
        private readonly IMapper _mapper;
        private readonly ILogger<AuthenticationService> _logger;
        private readonly ICacheService _cacheService;
        private readonly IPoolService _poolService;
        private readonly ISubscriptionService _subscriptionService;
        private readonly IBackgroundJobClient _backgroundJobClient;
        private readonly IEmailService _emailService;
        private readonly ICommonCacheService _commonCacheService;

        public TenantAuthenticationService(
            ITenantUnitOfWork tenantUow,
            IMasterUnitOfWork masterUow,
            IErrorMessages errorMessages,
            ITenantBaseUserService<TenantUser, TenantRole> baseUserService,
            IBaseDeviceService<TenantDevice> baseDeviceService,
            IJwtService jwtService,
            IMapper mapper,
            ILogger<AuthenticationService> logger,
            IOptionsMonitor<ProjectDefaultSettings> projectDefaultSettings,
            ICacheService cacheService,
            IPoolService poolService,
            ISubscriptionService subscriptionService,
            IBackgroundJobClient backgroundJobClient,
            IEmailService emailService,
            ICommonCacheService commonCacheService
            )
        {
            _tenantUow = tenantUow;
            _masterUow = masterUow;
            _errorMessages = errorMessages;
            _baseUserService = baseUserService;
            _baseDeviceService = baseDeviceService;
            _jwtService = jwtService;
            _mapper = mapper;
            _logger = logger;
            _IsSingleDeviceLogin = projectDefaultSettings.CurrentValue.IsSingleDeviceLogin.IsEnabled;
            _cacheService = cacheService;
            _poolService = poolService;
            _subscriptionService = subscriptionService;
            _backgroundJobClient = backgroundJobClient;
            _emailService = emailService;
            _commonCacheService = commonCacheService;
        }

        public async Task<ServiceResponse<TenantLoginResponse>> Login(string tenantId, TenantLoginRequest dto)
        {
            var serviceResponse = new ServiceResponse<TenantLoginResponse>();

            var presubscription = await _masterUow.GetRepository<PreSubscription>()
                .Table(true)
                .FirstOrDefaultAsync(x => x.TenantId == tenantId);

            if (presubscription != null && presubscription.Status != PreSubscriptionStatus.Completed)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REGISTRATION_IN_PROGRESS.ToString()));
                return serviceResponse;
            }

            if (_tenantUow is NoTenantUnitOfWork || String.IsNullOrEmpty(tenantId))
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_INVALID_TENANT_ID.ToString()));
                return serviceResponse;
            }

            var validationResult = new TenantLoginRequestValidator().Validate(dto);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                var user = await _baseUserService.GetUserByEmailAsync(dto.Email);

                if (user == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_INVALID_EMAIL_PASSWORD.ToString()));
                    return serviceResponse;
                }

                string pwd = dto.Password.Trim();

                UserLoginResults result = await _baseUserService.ValidateUser(user, pwd);

                if (result != UserLoginResults.Successful)
                {
                    if (result == UserLoginResults.Deleted || result == UserLoginResults.WrongPassword || result == UserLoginResults.UserNotExist)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_INVALID_EMAIL_PASSWORD.ToString()));
                        return serviceResponse;
                    }

                    if (result == UserLoginResults.NotActive)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ACCOUNT_NOT_VERIFIED.ToString()));
                        return serviceResponse;
                    }

                    if (result == UserLoginResults.NotAllowed || result == UserLoginResults.Locked)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ACCOUNT_BLOCKED.ToString()));
                        return serviceResponse;
                    }
                }

                var userRoles = await _baseUserService.GetUserRoles(user);

                serviceResponse.Data = await RegisterDeviceAndGenerateToken(tenantId, user, dto.Device);
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<bool>> Logout(string jti)
        {
            var serviceResponse = new ServiceResponse<bool>();

            var device = await _baseDeviceService.GetDeviceByAccessTokenJti(jti, false);
            if (device == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_DEVICE_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            InvalidateLoginToken(device);
            //InvalidatePushNotificationEndPoint(device);
            await _baseDeviceService.UpdateDeviceAsync(device);

            serviceResponse.Data = true;
            return serviceResponse;
        }

        public async Task<ServiceResponse<bool>> IsAdmin(string userId)
        {
            var serviceResponse = new ServiceResponse<bool>();

            if (string.IsNullOrEmpty(userId) || !Guid.TryParse(userId, out Guid userGuid))
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_INVALID_USER_ID.ToString()));
                return serviceResponse;
            }

            var user = await _baseUserService.GetUserByIdAsync(userGuid);
            if (user == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_USER_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            // Check if user is admin
            var roles = await _baseUserService.GetUserRoles(user);
            if (roles == null || roles.Count == 0)
            {
                serviceResponse.AddError(_errorMessages.Unauthorized(ErrorCode.ERR_USER_NOT_IN_ROLE.ToString()));
                return serviceResponse;
            }

            var isAdmin = roles.Any(r => r.Name.Equals(RoleSystemName.Admin.GetDisplayName(), StringComparison.OrdinalIgnoreCase));

            serviceResponse.Data = isAdmin;
            return serviceResponse;
        }

        public async Task<ServiceResponse<TenantLoginResponse>> RefreshToken(string tenantId, string deviceNo, string userId, string jti)
        {
            var serviceResponse = new ServiceResponse<TenantLoginResponse>();

            if (String.IsNullOrEmpty(tenantId))
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_TENANT_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            if (string.IsNullOrEmpty(deviceNo))
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_DEVICE_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            if (string.IsNullOrEmpty(userId) || !Guid.TryParse(userId, out Guid userGuid))
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_INVALID_USER_ID.ToString()));
                return serviceResponse;
            }

            var device = await _baseDeviceService.GetDeviceByDeviceNoAndUserId(deviceNo, userGuid, false);

            if (device == null || device.RefreshTokenJti != jti)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_INVALID_REFRESH_TOKEN.ToString()));
                return serviceResponse;
            }

            // Get user detail
            var user = await _baseUserService.GetUserByIdAsync(userGuid);
            // Map to response dto
            var response = _mapper.Map<TenantLoginResponse>(user);
            // Get user roles
            var roles = await _baseUserService.GetUserRoles(user);
            // Get all roles name
            response.Roles = (from o in roles select o.Name).ToList();
            // Generate Token
            var AccessTokenResult = await GenerateJWTAccessToken(tenantId, user, roles);
            var RefreshTokenResult = await GenerateJWTRefreshToken(tenantId, user, device);
            response.AccessToken = AccessTokenResult.Item1;
            response.RefreshToken = RefreshTokenResult.Item1;

            serviceResponse.Data = response;

            // Update new jti to device table
            device.AccessTokenJti = AccessTokenResult.Item2;
            device.RefreshTokenJti = RefreshTokenResult.Item2;
            await _baseDeviceService.UpdateDeviceAsync(device);

            return serviceResponse;
        }

        //public void InvalidatePushNotificationEndPoint(TenantDevice device)
        //{
        //    if (device.DeviceType == DeviceType.Android || device.DeviceType == DeviceType.IOS)
        //    {
        //        device.AwsAppTopicEndpoint = null;
        //        device.AwsDeviceEndpoint = null;
        //        device.AwsDeviceTopicEndpoint = null;
        //    }
        //}

        public void InvalidateLoginToken(TenantDevice device)
        {
            // Clear existing token
            device.AccessTokenJti = null;
            device.RefreshTokenJti = null;
        }

        public async Task<bool> SetTokenCacheInfo(TenantDevice device, string errorPropertyName)
        {
            if (device == null)
            {
                _logger.LogInformation("Logout Cache. Device is null");
                return false;
            }

            _logger.LogInformation("Logout Cache For Device Id: {0}, AccessTokenJti : {1}, RefreshToken : {1}", device.Id, device.AccessTokenJti, device.RefreshTokenJti);

            if (string.IsNullOrEmpty(device.AccessTokenJti) || string.IsNullOrEmpty(device.RefreshTokenJti))
            {
                _logger.LogInformation("Logout Cache. Device AccessTokenJti or RefreshTokenJti is null");
                return false;
            }

            AuthenticationCacheModel cacheValue = new AuthenticationCacheModel
            {
                DeviceId = device.Id,
                ErrorMsgName = errorPropertyName
            };

            var res1 = await _cacheService.SetCache(device.AccessTokenJti, cacheValue, TimeSpan.FromSeconds(_jwtService.GetAccessTokenExpiryDuration()));
            var res2 = await _cacheService.SetCache(device.RefreshTokenJti, cacheValue, TimeSpan.FromSeconds(_jwtService.GetRefreshTokenExpiryDuration()));

            if (!(res1 && res2))
            {
                _logger.LogError("Logout Cache Set Failed For Device Id: {0}", device.Id);
            }
            return (res1 && res2);

        }

        public async Task<ServiceResponse<TenantRegisterResponse>> PreRegister(TenantRegisterRequest dto)
        {
            var serviceResponse = new ServiceResponse<TenantRegisterResponse>();

            var passwordHash = await _baseUserService.HashPassword(dto.Password);

            var model = new CreatePreSubscriptionRequest
            {
                TenantId = dto.TenantId,
                AdminName = dto.AdminName,
                CompanyName = dto.CompanyName,
                Email = dto.Email,
                IdentityNo = dto.IdentityNo,
                PhoneNumber = dto.PhoneNumber,
                PasswordHash = passwordHash,
                ProductCurrencyId = dto.ProductCurrencyId
            };

            var result = await _subscriptionService.CreatePreSubscriptionAsync(model);

            serviceResponse.Data = _mapper.Map<TenantRegisterResponse>(result);
            return serviceResponse;
        }

        public async Task<ServiceResponse<bool>> CompleteRegister(string tenantId, string token)
        {
            var serviceResponse = new ServiceResponse<bool>();

            var preSubscription = await _masterUow.GetRepository<PreSubscription>()
                .Table(false)
                .FirstOrDefaultAsync(x => x.TenantId == tenantId && x.VerificationToken == token );

            if (preSubscription == null || preSubscription.Status == PreSubscriptionStatus.Completed)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_REGISTRATION_FAILED.ToString()));
                return serviceResponse;
            }

            // Update pre-subscription status to pending before transaction for polling purpose
            preSubscription.Status = PreSubscriptionStatus.RegistrationStarted;
            await _masterUow.GetRepository<PreSubscription>().UpdateAsync(preSubscription);

            _backgroundJobClient.Enqueue(() => _subscriptionService.CreateSubscriptionAsync(preSubscription));

            serviceResponse.Data = true;
            return serviceResponse;
        }
        public async Task<ServiceResponse<CheckRegisterStatusResponse>> CheckRegisterStatusAsync(string tenantId, string token, DeviceRegisterRequest device)
        {
            var serviceResponse = new ServiceResponse<CheckRegisterStatusResponse>();
            var preSubscription = await _masterUow.GetRepository<PreSubscription>()
                .Table(false)
                .FirstOrDefaultAsync(x => x.TenantId == tenantId && x.VerificationToken == token);

            if (preSubscription == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_PRE_SUBSCRIPTION_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            var result = new CheckRegisterStatusResponse
            {
                Status = preSubscription.Status
            };

            if (preSubscription.Status == PreSubscriptionStatus.Completed)
            {
                var user = await _baseUserService.GetUserByEmailAsync(preSubscription.Email);
                result.TenantLoginResponse = await RegisterDeviceAndGenerateToken(tenantId, user, device);
                await _masterUow.GetRepository<PreSubscription>().DeleteAsync(preSubscription);
            }

            serviceResponse.Data = result;

            return serviceResponse;
        }

        public async Task<ServiceResponse<DateTimeOffset>> RequestVerificationEmailAsync(string email)
        {
            var serviceResponse = new ServiceResponse<DateTimeOffset>();

            // check existing email
            var existingCache = await _commonCacheService.GetCache(email);
            
            if (existingCache != null && existingCache.Timestamp > DateTime.UtcNow.AddMinutes(-15)) // 15 minutes cache expiry
            {
                serviceResponse.Data = existingCache.Timestamp;
                return serviceResponse;
            }

            var subject = "BuildLah Email Verification OTP";
            var otp = OtpHelper.GenerateOtp();
            var parameters = new Dictionary<string, object>
            {
                { "OTP", otp }
            };

            await _commonCacheService.SetCache(email, otp);
            await _emailService.SendEmailAsync(email, subject, TemplateName.VerifyEmail, parameters);

            serviceResponse.Data = (await _commonCacheService.GetCache(email)).Timestamp;
            return serviceResponse;
        }

        public async Task<ServiceResponse<bool>> VerifyVerificationEmailAsync(string email, string otp)
        {
            var serviceResponse = new ServiceResponse<bool>();

            var cache = await _commonCacheService.GetCache(email);

            if (cache == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_EMAIL_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            if (otp != cache.CacheValue || cache.Timestamp < DateTime.UtcNow.AddMinutes(-15))
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_INVALID_OTP.ToString()));
                return serviceResponse;
            }

            // Clear cache after successful verification
            await _commonCacheService.DeleteCache(email);

            serviceResponse.Data = true;
            return serviceResponse;
        }

        public async Task<ServiceResponse<bool>> CheckTenantIdAndEmailAsync(string tenantId, string email)
        {
            var serviceResponse = new ServiceResponse<bool>();

            var existingPreSubscriptionByTenant = await _masterUow.GetRepository<PreSubscription>()
                .Table(true)
                .FirstOrDefaultAsync(x => x.TenantId == tenantId);

            var existingSubscriptionByTenant = await _masterUow.GetRepository<Subscription.Domains.Subscription>()
                .Table(true)
                .FirstOrDefaultAsync(x => x.TenantId == tenantId);

            if (existingPreSubscriptionByTenant != null || existingSubscriptionByTenant != null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_TENANT_EXISTS.ToString()));
                return serviceResponse;
            }

            var existingPreSubscriptionByEmail = await _masterUow.GetRepository<PreSubscription>()
                .Table(true)
                .FirstOrDefaultAsync(x => x.Email == email);

            var existingSubscriptionByEmail = await _masterUow.GetRepository<Subscription.Domains.Subscription>()
                .Table(true)
                .FirstOrDefaultAsync(x => x.Email == email);

            if (existingPreSubscriptionByEmail != null || existingSubscriptionByEmail != null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_ACCOUNT_EXISTS.ToString()));
                return serviceResponse;
            }

            serviceResponse.Data = true;
            return serviceResponse;
        }

        #region private methods
        private async Task<TenantLoginResponse> RegisterDeviceAndGenerateToken(string tenantId, TenantUser user, DeviceRegisterRequest dtoDevice)
        {
            // Map to response dto
            var response = _mapper.Map<TenantLoginResponse>(user);
            var device = _mapper.Map<TenantDevice>(dtoDevice);

            // Get user roles
            var roles = await _baseUserService.GetUserRoles(user);
            // Get all roles name
            response.Roles = (from o in roles select o.Name).ToList();

            // Generate Token
            var AccessTokenResult = await GenerateJWTAccessToken(tenantId, user, roles);
            var RefreshTokenResult = await GenerateJWTRefreshToken(tenantId, user, device);
            response.AccessToken = AccessTokenResult.Item1;
            response.RefreshToken = RefreshTokenResult.Item1;

            device.UserId = user.Id;
            device.AccessTokenJti = AccessTokenResult.Item2;
            device.RefreshTokenJti = RefreshTokenResult.Item2;

            // update jti to device table
            var isNewDevice = await _baseDeviceService.RegisterDevice(device);

            // invalidate old device
            if (_IsSingleDeviceLogin && isNewDevice)
            {
                await InvalidateOldDeviceLoginToken(device, user.Id);
            }

            return response;
        }

        /// <summary>
        /// Generate JWT Token using jwtservices.
        /// </summary>
        /// <param name="user"></param>
        /// <param name="expiry">Optional, default will use appsetting value</param>
        /// <returns></returns>
        private async Task<(string, string)> GenerateJWTAccessToken(string tenantId, TenantUser user, List<TenantRole> userRoles, TimeSpan? expiry = null)
        {
            List<Claim> claims = new List<Claim>
            {
                new Claim(JwtClaimIdentifiers.Id, user.Id.ToString()),
                new Claim(JwtClaimIdentifiers.FullName, user.FullName.ToString()),
                new Claim(JwtClaimIdentifiers.TenantId, tenantId)
            };

            // Add array list of roles name claim. net core will auto detect roles in jwt when using roles authorize
            foreach (var role in userRoles)
            {
                claims.Add(new Claim(JwtClaimIdentifiers.Roles, role.Name));
            }
            //Generate necessary claim
            if (expiry != null)
            {
                return await _jwtService.GenerateAccessToken(claims, expiry.Value);
            }
            return await _jwtService.GenerateAccessToken(claims);
        }
        /// <summary>
        /// Generate JWT Token using jwtservices.
        /// </summary>
        /// <param name="user"></param>
        /// <param name="expiry">Optional, default will use appsetting value</param>
        /// <returns>First parameter is RefreshToken and second is jti</returns>
        private async Task<(string, string)> GenerateJWTRefreshToken(string tenantId, TenantUser user, TenantDevice device, TimeSpan? expiry = null)
        {
            List<Claim> claims = new List<Claim>
            {
                new Claim(JwtClaimIdentifiers.Id, user.Id.ToString()),
                new Claim(JwtClaimIdentifiers.DeviceNo, device.DeviceNo.Trim()),
                new Claim(JwtClaimIdentifiers.TenantId, tenantId)
            };
            //Generate necessary claim
            if (expiry != null)
            {
                return await _jwtService.GenerateRefreshToken(claims, expiry.Value);
            }
            return await _jwtService.GenerateRefreshToken(claims);
        }

        private async Task CacheLogoutToken(TenantDevice device)
        {
            await SetTokenCacheInfo(device, ErrorCode.AUTHORIZATION_REQUIRED_INVALID_TOKEN.ToString());
        }
        private async Task CacheBanToken(TenantDevice device)
        {
            await SetTokenCacheInfo(device, ErrorCode.AUTHORIZATION_REQUIRED_BAN.ToString());
        }
        private async Task CacheOldLoginDeviceToken(TenantDevice device)
        {
            await SetTokenCacheInfo(device, ErrorCode.AUTHORIZATION_REQUIRED_NEW_DEVICE_LOGIN_DETECTED.ToString());
        }
        private async Task CacheOldLoginDeviceToken(IList<TenantDevice> devices)
        {
            foreach (var device in devices)
            {
                await SetTokenCacheInfo(device, ErrorCode.AUTHORIZATION_REQUIRED_NEW_DEVICE_LOGIN_DETECTED.ToString());
            }
        }
        private async Task InvalidateOldDeviceLoginToken(TenantDevice device, Guid userId)
        {
            // Invalidate all other device access token
            var devices = await _baseDeviceService.GetDevicesByUserId(userId, false);
            // Remove newly login device
            devices.Remove(devices.SingleOrDefault(x => x.DeviceNo == device.DeviceNo));
            if (devices.Count > 0)
            {
                await CacheOldLoginDeviceToken(devices);
                await _baseDeviceService.DeleteDeviceAsync(devices);
            }
        }
        #endregion
    }
}
