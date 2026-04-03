using BuildLah.Data.Core;
using BuildLah.Jwt.Models;
using BuildLah.Library.Extensions;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace BuildLah.Api.Models
{
    public class MasterWorkContext : IMasterWorkContext
    {
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly IMasterUnitOfWork _masterUow;
        /// <summary>
        /// Work Context centralise location get all the information from the context user.
        /// </summary>
        public MasterWorkContext(
            IHttpContextAccessor httpContextAccessor,
            IMasterUnitOfWork masterUow
            )
        {
            _httpContextAccessor = httpContextAccessor;
            _masterUow = masterUow;
        }
        public string GetCurrentUserId()
        {
            try
            {
                return _httpContextAccessor.HttpContext.User.Claims.FirstOrDefault(c => c.Type == JwtClaimIdentifiers.Id).Value;
            }
            catch (Exception)
            {
                throw new UnauthorizedAccessException(null);
            }
        }

        public string GetCurrentDeviceNo()
        {
            try
            {
                return _httpContextAccessor.HttpContext.User.Claims.FirstOrDefault(c => c.Type == JwtClaimIdentifiers.DeviceNo).Value;
            }
            catch (Exception)
            {
                throw new UnauthorizedAccessException(null);
            }
        }

        public string GetCurrentJti()
        {
            try
            {
                return _httpContextAccessor.HttpContext.User.Claims.FirstOrDefault(c => c.Type == JwtClaimIdentifiers.Jti).Value;
            }
            catch (Exception)
            {
                throw new UnauthorizedAccessException(null);
            }
        }

        public IList<string> GetRoles()
        {
            try
            {
                return _httpContextAccessor.HttpContext.User.Claims
                        .Where(c => c.Type == ClaimsIdentity.DefaultRoleClaimType)
                        .Select(c => c.Value)
                        .ToList();
            }
            catch (Exception)
            {
                throw new UnauthorizedAccessException(null);
            }
        }
        /// <summary>
        /// Compare pass in Id and claim user Id
        /// </summary>
        /// <param name="id"></param>
        /// <param name="currentUserId"></param>
        /// <returns></returns>
        public bool IsOwner(string id, out string currentUserId)
        {
            currentUserId = _httpContextAccessor.HttpContext.User.Claims.FirstOrDefault(c => c.Type == JwtClaimIdentifiers.Id).Value;
            if (!string.Equals(id, currentUserId, StringComparison.OrdinalIgnoreCase))
            {
                return false;
            }
            return true;
        }

        public async Task<bool> IsEmailOwner(string email)
        {
            // Make sure email is from from the same userId
            Guid currentUserId = Guid.Parse(_httpContextAccessor.HttpContext.User.Claims.FirstOrDefault(c => c.Type == JwtClaimIdentifiers.Id).Value);

            string userEmail = await _masterUow.GetRepository<User.Domains.User>().Table(true)
                .Where(x => x.Id == currentUserId)
                .Select(x => x.Email)
                .FirstOrDefaultAsync();

            if (!string.Equals(userEmail, email.Trim(), StringComparison.OrdinalIgnoreCase))
            {
                return false;
            }
            return true;
        }

        public string GetEmailToken()
        {
            try
            {
                return _httpContextAccessor.HttpContext.User.Claims.FirstOrDefault(c => c.Type == JwtClaimIdentifiers.EmailToken).Value;
            }
            catch (Exception)
            {
                throw new UnauthorizedAccessException(null);
            }
        }
        public string GetResetToken()
        {
            try
            {
                return _httpContextAccessor.HttpContext.User.Claims.FirstOrDefault(c => c.Type == JwtClaimIdentifiers.ResetPasswordToken).Value;
            }
            catch (Exception)
            {
                throw new UnauthorizedAccessException(null);
            }
        }
    }
}
