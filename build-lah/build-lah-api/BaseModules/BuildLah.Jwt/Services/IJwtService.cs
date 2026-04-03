using BuildLah.Jwt.Models;
using Microsoft.IdentityModel.Tokens;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Jwt.Services
{
    public interface IJwtService
    {
        Task<(string, string)> GenerateAccessToken(List<Claim> claims, bool isMaster = false);
        Task<(string, string)> GenerateAccessToken(List<Claim> claims, TimeSpan expiration, bool isMaster = false);
        Task<(string, string)> GenerateRefreshToken(List<Claim> claims, bool isMaster = false);
        Task<(string, string)> GenerateRefreshToken(List<Claim> claims, TimeSpan expiration, bool isMaster = false);
        Task<string> GenerateRandomBasicToken(List<Claim> claims, TimeSpan expiration, bool isMaster = false);
        Task<TokenValidationParameters> GetTokenValidationParameters(bool isMaster = false);
        List<CustomPolicy> GetPolicyOption();
        IEnumerable<Claim> ReadJwtToken(string jwtToken);
        bool IsJwtTokenExpired(string jwtToken);
        int GetAccessTokenExpiryDuration(bool isMaster = false);
        int GetRefreshTokenExpiryDuration(bool isMaster = false);
    }
}
