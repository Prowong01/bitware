using BuildLah.Authentication.Dtos;
using BuildLah.AzureTableStorage.Entities;
using BuildLah.Commons;
using BuildLah.Subscription.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Authentication.Services
{
    public interface ITenantAuthenticationService
    {
        Task<ServiceResponse<TenantLoginResponse>> Login(string tenantId, TenantLoginRequest dto);
        Task<ServiceResponse<bool>> Logout(string jti);
        Task<ServiceResponse<bool>> IsAdmin(string userId);
        Task<ServiceResponse<TenantLoginResponse>> RefreshToken(string tenantId, string deviceNo, string userId, string jti);
        Task<ServiceResponse<TenantRegisterResponse>> PreRegister(TenantRegisterRequest dto);
        Task<ServiceResponse<bool>> CompleteRegister(string tenantId, string token);
        Task<ServiceResponse<DateTimeOffset>> RequestVerificationEmailAsync(string email);
        Task<ServiceResponse<bool>> VerifyVerificationEmailAsync(string email, string otp);
        Task<ServiceResponse<bool>> CheckTenantIdAndEmailAsync(string tenantId, string email);
        Task<ServiceResponse<CheckRegisterStatusResponse>> CheckRegisterStatusAsync(string tenantId, string token, DeviceRegisterRequest device);
    }
}
