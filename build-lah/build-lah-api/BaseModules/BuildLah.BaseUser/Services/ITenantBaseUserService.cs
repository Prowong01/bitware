using Microsoft.AspNetCore.Identity;
using System;
using System.Collections.Generic;
using System.Text;
using System.Threading.Tasks;
using BuildLah.Data.Core;
using BuildLah.BaseUser.Domains;
using BuildLah.BaseUser.Models;

namespace BuildLah.BaseUser.Services
{
    public interface ITenantBaseUserService<T, U> where T : BaseUser.Domains.BaseUser, IEntity where U : BaseUser.Domains.BaseRole, IEntity
    {
        //IPagedList<Domain.BaseUser> GetAllUsers(string searchColumn, string searchString, string orderBy, string sortColumn, int skip = 0, int take = int.MaxValue);
        Task<IList<T>> GetUserByIdsAsync(IEnumerable<Guid> ids, bool isReadOnly = true);
        Task<T> GetUserByIdAsync(Guid id);
        Task<T> GetUserByUsernameAsync(string username);
        Task<T> GetUserByEmailAsync(string email);
        Task<T> GetUserByOAuthLoginAsync(string provider, string providerUserId);
        Task<List<U>> GetUserRoles(T user);
        Task<T> UpdateUserAsync(T user);
        Task<DeleteUserResult> DeleteUserAsync(T user);
        Task<AccountRegistrationResult> RegisterAccountAsync(T request, List<string> roles);
        Task<AccountRegistrationResult> RegisterAccountUsingEmailAsync(T request, List<string> roles, bool isAdminPortal);
        Task<AccountRegistrationResult> RegisterAccountUsingOAuthAsync(T request, string provider, List<string> roles);
        Task<UserLoginResults> ValidateUser(T user, string password);
        Task<bool> ValidateUserRole(T user, List<string> roles);
        Task<ChangePasswordResult> ChangePasswordAsync(T user, string newPassword, string currentPassword);
        Task<string> GenerateEmailVerificationToken(T user);
        Task<bool> VerifyEmail(T user, string verifyEmailToken);
        Task<string> GenerateResetPasswordToken(T user);
        Task<ResetPasswordResult> ResetPassword(T user, string resetToken, string newPassword);
        string GenerateRandomNumber(int length);
        Task<ChangeRoleResult> ChangeUserRole(T user, string oldRole, string newRole);
        Task<ChangeRoleResult> AddToRoleAsync(T user, string role);
        Task<ChangeRoleResult> RemoveFromRoleAsync(T user, string role);
        Task<string> HashPassword(string password);
    }
}
