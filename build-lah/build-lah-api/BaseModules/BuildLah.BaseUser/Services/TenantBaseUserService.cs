using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Cryptography;
using System.Threading.Tasks;
using BuildLah.BaseUser.Models;
using BuildLah.Data.Core;
using BuildLah.Library.Extensions;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace BuildLah.BaseUser.Services
{
    public class TenantBaseUserService<T, U> : ITenantBaseUserService<T, U> where T : BaseUser.Domains.BaseUser, IEntity where U : BaseUser.Domains.BaseRole, IEntity
    {
        private const string DELETETAG = "Delete";
        private readonly SignInManager<T> _signInManager;
        private readonly UserManager<T> _userManager;
        private readonly RoleManager<U> _roleManager;
        private readonly ITenantUnitOfWork _unitOfWork;
        public TenantBaseUserService(
            SignInManager<T> signInManager,
            UserManager<T> userManager,
            ITenantUnitOfWork unitOfWork,
            RoleManager<U> roleManager
            )
        {
            _signInManager = signInManager;
            _userManager = userManager;
            _roleManager = roleManager;
            _unitOfWork = unitOfWork;
        }

        private T GetUserClass()
        {
            return (T)Activator.CreateInstance(typeof(T));
        }

        private U GetRoleClass()
        {
            return (U)Activator.CreateInstance(typeof(U));
        }

        public async Task<T> GetUserByEmailAsync(string email)
        {
            return await _userManager.FindByEmailAsync(email);
        }

        public async Task<T> GetUserByIdAsync(Guid id)
        {
            return await _userManager.FindByIdAsync(id.ToString());
        }

        public async Task<T> GetUserByOAuthLoginAsync(string provider, string providerUserId)
        {
            return await _userManager.FindByLoginAsync(provider, providerUserId);
        }
        public virtual async Task<IList<T>> GetUserByIdsAsync(IEnumerable<Guid> ids, bool isReadOnly = true)
        {
            Guid uid = ids.First();

            return await _unitOfWork.GetRepository<T>().Table(isReadOnly)
            .Where(x => ids.Contains(x.Id)).ToListAsync();
        }

        public async Task<T> GetUserByUsernameAsync(string username)
        {
            return await _userManager.FindByNameAsync(username);
        }

        public async Task<List<U>> GetUserRoles(T user)
        {
            try
            {
                if (user == null)
                    throw new Exception("User information is not provided.");

                var userRoles = new List<string>(await _userManager.GetRolesAsync(user));
                var roles = await _roleManager.Roles.Where(x => userRoles.Contains(x.Name)).ToListAsync();
                return roles;
            }
            catch (Exception)
            {
                throw new Exception("User information is not provided.");
            }
        }

        public async Task<T> UpdateUserAsync(T user)
        {
            try
            {
                if (user == null)
                    throw new Exception("Update user information is not provided.");

                var result = await _userManager.UpdateAsync(user);

                if (!result.Succeeded)
                {
                    throw new Exception(result.ToString());
                }
            }
            catch (Exception)
            {
                throw new Exception("Update user information is not provided.");
            }
            return user;
        }

        public async Task<DeleteUserResult> DeleteUserAsync(T user)
        {
            if (user == null)
                throw new ArgumentNullException(nameof(user));


            // Remove social login info
            if (user.Provider.HasValue)
            {
                await _userManager.RemoveLoginAsync(user, user.Provider.ToString(), user.UserName);
            }

            // Update Username and Email with delete tag. Username and email must be unique column.
            // Else registration using same email or username will fail
            var nowString = DateTime.UtcNow.ToUnixEpochDate();
            user.UserName = string.Format("{0}_{1}_{2}", DELETETAG, nowString, user.UserName);
            user.NormalizedUserName = string.Format("{0}_{1}_{2}", DELETETAG, nowString, user.NormalizedUserName);
            user.Email = string.Format("{0}_{1}_{2}", DELETETAG, nowString, user.Email);
            user.NormalizedEmail = string.Format("{0}_{1}_{2}", DELETETAG, nowString, user.NormalizedEmail);

            var result = await _userManager.UpdateAsync(user);
            if (!result.Succeeded)
            {
                return DeleteUserResult.Failed;
            }

            result = await _userManager.DeleteAsync(user);

            if (!result.Succeeded)
            {
                return DeleteUserResult.Failed;
            }
            return DeleteUserResult.Successful;
        }

        public virtual async Task<AccountRegistrationResult> RegisterAccountAsync(T request, List<string> roles)
        {
            var result = new AccountRegistrationResult();
            try
            {
                if (request.UserName.IsBlank())
                {
                    result.AddError(ErrorCode.ERR_USERNAME_REQ.ToString());
                    return result;
                }

                if (request.Password.IsBlank())
                {
                    result.AddError(ErrorCode.ERR_PASSWORD_REQ.ToString());
                    return result;
                }

                var user = await GetUserByUsernameAsync(request.UserName);
                if (user != null)
                {
                    result.AddError(ErrorCode.ERR_USER_ALREADY_REGISTERED.ToString());
                    return result;
                }

                var existingRoles = _roleManager.Roles.Select(e => e.Name).ToList();
                foreach (var role in roles)
                {
                    var validateRole = existingRoles.Contains(role);
                    if (!validateRole)
                    {
                        result.AddError(ErrorCode.ERR_INVALID_ROLE.ToString());
                        return result;
                    }
                }

                // Trim UserName to make sure is clean
                request.UserName = request.UserName.Trim();
                request.LastLoginAt = DateTime.UtcNow;

                var registrationResult = await _userManager.CreateAsync(request, request.Password.Trim());

                if (!registrationResult.Succeeded)
                {
                    if (!IsFullfillPasswordStrength(registrationResult))
                    {
                        result.AddError(ErrorCode.ERR_PASSWORD_LOW_STRENGTH.ToString());
                        return result;
                    }
                    else if (!IsFullfillUserFormat(registrationResult))
                    {
                        result.AddError(ErrorCode.ERR_USERNAME_INVALID_FORMAT.ToString());
                        return result;
                    }
                    else
                    {
                        result.AddError(ErrorCode.ERR_REGISTRATION_FAILED.ToString());
                        return result;
                    }
                }

                if (!roles.IsBlank())
                {
                    foreach (var role in roles)
                    {
                        var roleResult = await _userManager.AddToRoleAsync(request, role);
                        if (!roleResult.Succeeded)
                        {
                            result.AddError(ErrorCode.ERR_CREATE_ROLE_FAILED.ToString());
                            return result;
                        }
                    }
                }
            }
            catch (Exception)
            {
                result.AddError(ErrorCode.ERR_SYSTEM.ToString());
                return result;
            }

            return result;
        }

        public virtual async Task<AccountRegistrationResult> RegisterAccountUsingEmailAsync(T request, List<string> roles, bool isAdminPortal)
        {
            var result = new AccountRegistrationResult();
            try
            {
                if (request.Email.IsBlank())
                {
                    result.AddError(ErrorCode.ERR_EMAIL_REQ.ToString());
                    return result;
                }

                if (request.Password.IsBlank())
                {
                    result.AddError(ErrorCode.ERR_PASSWORD_REQ.ToString());
                    return result;
                }
                var user = await GetUserByEmailAsync(request.Email);
                if (user != null)
                {
                    result.AddError(ErrorCode.ERR_USER_ALREADY_REGISTERED.ToString());
                    return result;
                }

                var existingRoles = _roleManager.Roles.Select(e => e.Name).ToList();
                foreach (var role in roles)
                {
                    var validateRole = existingRoles.Contains(role);
                    if (!validateRole)
                    {
                        result.AddError(ErrorCode.ERR_INVALID_ROLE.ToString());
                        return result;
                    }
                }

                var now = DateTime.UtcNow;
                // Trim email to make sure is clean
                request.Email = request.Email.Trim();
                if (!isAdminPortal)
                    request.UserName = request.Email;
                else
                    request.UserName = request.UserName;
                request.LastRequestEmailAt = now;
                request.LastLoginAt = now;
                request.ModifiedAt = now;

                var registrationResult = await _userManager.CreateAsync(request, request.Password.Trim());

                if (!registrationResult.Succeeded)
                {
                    if (!IsFullfillPasswordStrength(registrationResult))
                    {
                        result.AddError(ErrorCode.ERR_PASSWORD_LOW_STRENGTH.ToString());
                        return result;
                    }
                    else if (!IsFullfillUserFormat(registrationResult))
                    {
                        result.AddError(ErrorCode.ERR_USERNAME_INVALID_FORMAT.ToString());
                        return result;
                    }
                    else
                    {
                        result.AddError(ErrorCode.ERR_REGISTRATION_FAILED.ToString());
                        return result;
                    }
                }

                if (!roles.IsBlank())
                {
                    foreach (var role in roles)
                    {
                        var roleResult = await _userManager.AddToRoleAsync(request, role);
                        if (!roleResult.Succeeded)
                        {
                            result.AddError(ErrorCode.ERR_CREATE_ROLE_FAILED.ToString());
                            return result;
                        }
                    }
                }
            }
            catch (Exception)
            {
                result.AddError(ErrorCode.ERR_SYSTEM.ToString());
                return result;
            }

            return result;
        }

        public virtual async Task<AccountRegistrationResult> RegisterAccountUsingOAuthAsync(T request, string provider, List<string> roles)
        {
            var result = new AccountRegistrationResult();
            var existingRoles = _roleManager.Roles.Select(e => e.Name).ToList();
            foreach (var role in roles)
            {
                var validateRole = existingRoles.Contains(role);
                if (!validateRole)
                {
                    result.AddError("Invalid role provided by user");
                    return result;
                }
            }

            var registrationResult = await _userManager.CreateAsync(request);

            if (!registrationResult.Succeeded)
            {
                result.AddError("Account registration is failed. " + registrationResult.Errors.FirstOrDefault().Description);
                return result;
            }

            if (!roles.IsBlank())
            {
                foreach (var role in roles)
                {
                    var roleResult = await _userManager.AddToRoleAsync(request, role);
                    if (!roleResult.Succeeded)
                    {
                        result.AddError("Role creation is failed");
                        return result;
                    }
                }
            }

            var oauthInfo = new UserLoginInfo(provider, request.UserName, request.FullName);
            var userExternalRegistrationResult = await _userManager.AddLoginAsync(request, oauthInfo);

            if (!userExternalRegistrationResult.Succeeded)
            {
                result.AddError("OAuth registration is failed:" + userExternalRegistrationResult.Errors.FirstOrDefault().Description);
                return result;
            }

            return result;
        }

        public virtual async Task<UserLoginResults> ValidateUser(T user, string password)
        {
            if (user == null)
                return UserLoginResults.UserNotExist;

            if (user.IsDeleted)
                return UserLoginResults.Deleted;

            if (password.IsBlank())
                return UserLoginResults.WrongPassword;

            var signInResult = await _signInManager.PasswordSignInAsync(user, password, false, lockoutOnFailure: true);
            if (!signInResult.Succeeded)
            {
                // If didn't set is active to true will failed
                if (!user.IsActive)
                    return UserLoginResults.NotActive;

                if (signInResult.IsNotAllowed)
                    return UserLoginResults.NotAllowed;

                if (signInResult.IsLockedOut)
                    return UserLoginResults.Locked;



                return UserLoginResults.WrongPassword;
            }

            user.LastLoginAt = DateTime.UtcNow;
            await UpdateUserAsync(user);
            return UserLoginResults.Successful;
        }

        public virtual async Task<bool> ValidateUserRole(T user, List<string> roles)
        {
            if (user == null)
                return false;

            if (roles != null && roles.Count > 0)
            {
                var userRoles = new List<string>(await _userManager.GetRolesAsync(user));
                if (!userRoles.Any(e => roles.Any(x => e == x)))
                {
                    return false;
                }
            }

            return true;
        }

        public virtual async Task<ChangePasswordResult> ChangePasswordAsync(T user, string newPassword, string currentPassword)
        {
            if (user == null)
                return ChangePasswordResult.UserNotExist;

            var result = await _userManager.ChangePasswordAsync(user, currentPassword, newPassword);

            if (!result.Succeeded)
            {
                if (result.Errors.Any(e => e.Code == "PasswordMismatch"))
                {
                    return ChangePasswordResult.PasswordNotMatch;
                }
                else
                {
                    return ChangePasswordResult.PasswordLowStrength;
                }
            }

            return ChangePasswordResult.Successful;
        }

        public virtual async Task<string> GenerateEmailVerificationToken(T user)
        {
            return await _userManager.GenerateEmailConfirmationTokenAsync(user);
        }

        public virtual async Task<bool> VerifyEmail(T user, string verifyEmailToken)
        {
            var result = await _userManager.ConfirmEmailAsync(user, verifyEmailToken);
            if (!result.Succeeded)
            {
                return false;
            }
            // Update confirmed date time
            user.EmailConfirmedAt = DateTime.UtcNow;
            // Set active
            await SetIsActive(user, true);
            return true;
        }

        private async Task<T> SetIsActive(T user, bool IsActive)
        {
            if (user == null)
                throw new Exception("Update user information is not provided");

            try
            {
                user.IsActive = IsActive;
                var result = await _userManager.UpdateAsync(user);

                if (!result.Succeeded)
                {
                    throw new Exception(result.ToString());
                }
            }
            catch (Exception)
            {
                throw new Exception("Update user active flag is failed");
            }
            return user;
        }
        public virtual async Task<string> GenerateResetPasswordToken(T user)
        {
            return await _userManager.GeneratePasswordResetTokenAsync(user);
        }

        public virtual string GenerateRandomNumber(int length)
        {
            using RNGCryptoServiceProvider cryptRNG = new RNGCryptoServiceProvider();
            string result = "";

            while (!result.Any(char.IsDigit))
            {
                byte[] tokenBuffer = new byte[length];
                cryptRNG.GetBytes(tokenBuffer);
                result = Convert.ToBase64String(tokenBuffer);
            }

            return result;
        }

        public virtual async Task<ResetPasswordResult> ResetPassword(T user, string resetToken, string newPassword)
        {
            if (user == null)
                return ResetPasswordResult.UserNotExist;

            var resetPasswordResult = await _userManager.ResetPasswordAsync(user, resetToken, newPassword.Trim());

            if (!resetPasswordResult.Succeeded)
            {
                if (!IsFullfillPasswordStrength(resetPasswordResult))
                {
                    return ResetPasswordResult.PasswordLowStrength;
                }
                return ResetPasswordResult.ResetFailed;
            }
            return ResetPasswordResult.Successful;
        }

        private bool IsFullfillPasswordStrength(IdentityResult result)
        {
            //{Failed : PasswordTooShort,PasswordRequiresNonAlphanumeric,PasswordRequiresDigit,PasswordRequiresUpper}
            if (result.Errors.Any(e => e.Code == "PasswordTooShort" ||
                                        e.Code == "PasswordRequiresNonAlphanumeric" ||
                                        e.Code == "PasswordRequiresDigit" ||
                                        e.Code == "PasswordRequiresUpper"))
            {
                return false;
            }
            else
            {
                return true;
            }
        }

        private bool IsFullfillUserFormat(IdentityResult result)
        {
            if (result.Errors.Any(e => e.Code == "InvalidUserName"))
            {
                return false;
            }
            else
            {
                return true;
            }
        }

        public async Task<ChangeRoleResult> ChangeUserRole(T user, string oldRole, string newRole)
        {
            var result = new ChangeRoleResult();
            var addRoleResult = await _userManager.AddToRoleAsync(user, newRole);

            if (!addRoleResult.Succeeded)
            {
                var error = string.Join(",", addRoleResult.Errors.Select(e => e.Description));
                //_logger.LogWarning("Add role failed: " + error);
                result.AddError(ErrorCode.ERR_ADD_ROLE_FAILED.ToString());
                return result;
            }

            var removeRoleResult = await _userManager.RemoveFromRoleAsync(user, oldRole);

            if (!removeRoleResult.Succeeded)
            {
                var error = string.Join(",", removeRoleResult.Errors.Select(e => e.Description));
                //_logger.LogWarning("Add role failed: " + error);
                result.AddError(ErrorCode.ERR_ADD_ROLE_FAILED.ToString());
            }
            return result;
        }

        public async Task<ChangeRoleResult> AddToRoleAsync(T user, string role)
        {
            var result = new ChangeRoleResult();
            var addRoleResult = await _userManager.AddToRoleAsync(user, role);

            if (!addRoleResult.Succeeded)
            {
                var error = string.Join(",", addRoleResult.Errors.Select(e => e.Description));
                //_logger.LogWarning("Add role failed: " + error);
                result.AddError(ErrorCode.ERR_ADD_ROLE_FAILED.ToString());
            }
            return result;
        }
        public async Task<ChangeRoleResult> RemoveFromRoleAsync(T user, string role)
        {
            var result = new ChangeRoleResult();
            var removeRoleResult = await _userManager.RemoveFromRoleAsync(user, role);

            if (!removeRoleResult.Succeeded)
            {
                var error = string.Join(",", removeRoleResult.Errors.Select(e => e.Description));
                //_logger.LogWarning("Add role failed: " + error);
                result.AddError(ErrorCode.ERR_ADD_ROLE_FAILED.ToString());
            }
            return result;
        }

        public async Task<string> HashPassword(string password)
        {
            password = password.Trim();
            return _userManager.PasswordHasher.HashPassword(null, password);
        }
    }
}
