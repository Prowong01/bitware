using BuildLah.Jwt.Models;
using BuildLah.Library.Extensions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Jwt.Services
{
    public class JwtService : IJwtService
    {
        private const string AccessTokenIdentityName = "api_token";
        private const string RefreshTokenIdentityName = "refresh_token";
        private RsaSecurityKey _signedKey = null;
        private readonly MasterJwtSettings _jwtMasterIssuerOptions;
        private readonly TenantJwtSettings _jwtTenantIssuerOptions;

        public JwtService(
            IOptionsMonitor<MasterJwtSettings> jwtMasterIssuerOptions,
            IOptionsMonitor<TenantJwtSettings> jwtTenantIssuerOptions
            )
        {
            // Load JwtSetting from appsetting
            _jwtMasterIssuerOptions = jwtMasterIssuerOptions.CurrentValue;
            _jwtTenantIssuerOptions = jwtTenantIssuerOptions.CurrentValue;
        }

        public int GetAccessTokenExpiryDuration(bool isMaster = false)
        {
            return isMaster ? _jwtMasterIssuerOptions.ValidDurationInSecond : _jwtTenantIssuerOptions.ValidDurationInSecond;
        }

        public int GetRefreshTokenExpiryDuration(bool isMaster = false)
        {
            return isMaster ? _jwtMasterIssuerOptions.RefreshTokenValidDurationInSecond : _jwtTenantIssuerOptions.RefreshTokenValidDurationInSecond;
        }

        public async Task<(string, string)> GenerateAccessToken(List<Claim> claims, bool isMaster = false)
        {
            return await AccessToken(claims, null, isMaster);
        }

        public async Task<(string, string)> GenerateAccessToken(List<Claim> claims, TimeSpan expiration, bool isMaster = false)
        {
            return await AccessToken(claims, expiration, isMaster);
        }

        public async Task<(string, string)> GenerateRefreshToken(List<Claim> claims, bool isMaster = false)
        {
            return await RefreshToken(claims, null, isMaster);
        }

        public async Task<(string, string)> GenerateRefreshToken(List<Claim> claims, TimeSpan expiration, bool isMaster = false)
        {
            return await RefreshToken(claims, expiration, isMaster);
        }

        public async Task<string> GenerateRandomBasicToken(List<Claim> claims, TimeSpan expiration, bool isMaster = false)
        {
            return await Task.Run(() =>
            {
                return CreateAsymmetricToken(claims, false, expiration, isMaster);
            });
        }

        private async Task<(string, string)> AccessToken(List<Claim> claims, TimeSpan? expiration, bool isMaster = false)
        {
            // Generate Jti
            string jti = isMaster ? await _jwtMasterIssuerOptions.JtiGenerator() : await _jwtTenantIssuerOptions.JtiGenerator();
            // Set token type
            claims.Add(new Claim(JwtClaimIdentifiers.Rol, AccessTokenIdentityName));
            claims.Add(new Claim(JwtClaimIdentifiers.Jti, jti));
            return (await Task.Run(() =>
            {
                return CreateAsymmetricToken(claims, false, expiration);
            }), jti);
        }

        private async Task<(string, string)> RefreshToken(List<Claim> claims, TimeSpan? expiration, bool isMaster = false)
        {
            // Generate Jti
            string jti = isMaster ? await _jwtMasterIssuerOptions.JtiGenerator() : await _jwtTenantIssuerOptions.JtiGenerator();
            // Set token type
            claims.Add(new Claim(JwtClaimIdentifiers.Rol, RefreshTokenIdentityName));
            claims.Add(new Claim(JwtClaimIdentifiers.Jti, jti));
            return (await Task.Run(() =>
            {
                return CreateAsymmetricToken(claims, true, expiration);
            }), jti);
        }

        private string CreateAsymmetricToken(List<Claim> claims, bool isRefreshToken, TimeSpan? expiration = null, bool isMaster = false)
        {
            var privateKey = isMaster ? _jwtMasterIssuerOptions.PrivateKey : _jwtTenantIssuerOptions.PrivateKey;

            if (string.IsNullOrEmpty(privateKey))
            {
                throw new Exception("No Private Key Loaded");
            }
            if (_signedKey == null)
            {
                RSA rsa = RSA.Create();
                var jwtPrivateKey = privateKey;
                rsa.ImportRSAPrivateKey(Convert.FromBase64String(jwtPrivateKey), out _);

                _signedKey = new RsaSecurityKey(rsa);
            }

            DateTime newExpired;
            if (isRefreshToken)
            {
                if (expiration.HasValue)
                {
                    newExpired = isMaster ? _jwtMasterIssuerOptions.IssuedAt.Add(expiration.Value) : _jwtTenantIssuerOptions.IssuedAt.Add(expiration.Value);
                } 
                else
                {
                    newExpired = isMaster ? _jwtMasterIssuerOptions.RefreshTokenExpiration : _jwtTenantIssuerOptions.RefreshTokenExpiration;
                }
            }
            else
            {
                if (expiration.HasValue)
                {
                    newExpired = isMaster ? _jwtMasterIssuerOptions.IssuedAt.Add(expiration.Value) : _jwtTenantIssuerOptions.IssuedAt.Add(expiration.Value);
                }
                else
                {
                    newExpired = isMaster ? _jwtMasterIssuerOptions.Expiration : _jwtTenantIssuerOptions.Expiration;
                }
            }

            var descriptor = new SecurityTokenDescriptor
            {
                Issuer = isMaster ? _jwtMasterIssuerOptions.Issuer : _jwtTenantIssuerOptions.Issuer,
                Audience = isMaster ? _jwtMasterIssuerOptions.Audience : _jwtTenantIssuerOptions.Audience,
                IssuedAt = isMaster ? _jwtMasterIssuerOptions.IssuedAt : _jwtTenantIssuerOptions.IssuedAt,
                NotBefore = isMaster ? _jwtMasterIssuerOptions.NotBefore : _jwtTenantIssuerOptions.NotBefore,
                Expires = newExpired,
                Subject = new ClaimsIdentity(claims),
                SigningCredentials = new SigningCredentials(_signedKey, SecurityAlgorithms.RsaSha256)
            };


            JwtSecurityTokenHandler tokenHandler = new JwtSecurityTokenHandler();
            SecurityToken token = tokenHandler.CreateToken(descriptor);
            return tokenHandler.WriteToken(token);
        }

        public IEnumerable<Claim> ReadJwtToken(string jwtToken)
        {
            // Parse the JWT
            var handler = new JwtSecurityTokenHandler();
            var deserializedToken = handler.ReadJwtToken(jwtToken);
            return deserializedToken.Claims;
        }
        public bool IsJwtTokenExpired(string jwtToken)
        {
            var claims = ReadJwtToken(jwtToken);
            var expClaim = claims.FirstOrDefault(x => x.Type == JwtClaimIdentifiers.Expiration).Value;
            if (expClaim != null)
            {
                var expirationTime = DateTimeOffset.FromUnixTimeSeconds(long.Parse(expClaim)).DateTime;
                var now = DateTime.UtcNow;
                if (expirationTime < now)
                {
                    return true;
                }
                return false;
            }
            else
            {
                return true;
            }
        }
        public async Task<TokenValidationParameters> GetTokenValidationParameters(bool isMaster = false)
        {
            return await Task.Run(() =>
            {
                return SetupValidationRules(isMaster);
            });
        }

        private TokenValidationParameters SetupValidationRules(bool isMaster = false)
        {
            var publicKey = isMaster ? _jwtMasterIssuerOptions.PublicKey : _jwtTenantIssuerOptions.PublicKey;

            if (string.IsNullOrEmpty(publicKey))
            {
                throw new Exception("No Public Key Loaded");
            }

            // Import public key
            RSA rsa = RSA.Create();
            // Do not remove. Importance line else will got key corrupt error.
            var jwtPublicKey = publicKey;
            rsa.ImportSubjectPublicKeyInfo(Convert.FromBase64String(jwtPublicKey), out _);

            var validateKey = new RsaSecurityKey(rsa);

            var validationParameters = new TokenValidationParameters()
            {
                RequireExpirationTime = true,
                RequireSignedTokens = true,
                ValidateLifetime = true,
                ClockSkew = TimeSpan.Zero,
                ValidateAudience = true,
                ValidateIssuer = true,
                ValidIssuer = isMaster ? _jwtMasterIssuerOptions.Issuer : _jwtTenantIssuerOptions.Issuer,
                ValidAudience = isMaster ? _jwtMasterIssuerOptions.Audience : _jwtTenantIssuerOptions.Audience,
                IssuerSigningKey = validateKey,
            };

            return validationParameters;
        }

        public List<CustomPolicy> GetPolicyOption()
        {
            List<CustomPolicy> optionsPolicyList = new List<CustomPolicy>
            {
                // customise policy
                new CustomPolicy
                {
                    Name = SystemPolicy.UserPolicy.GetDisplayName(),
                    Policy = new AuthorizationPolicyBuilder()
                        .RequireAuthenticatedUser()
                        .AddRequirements(new UserPolicy())
                        .Build()
                },
                // Require special claim attribute
                new CustomPolicy
                {
                    Name = SystemPolicy.RefreshToken.GetDisplayName(),
                    Policy = new AuthorizationPolicyBuilder()
                        .RequireAuthenticatedUser()
                        .RequireClaim(JwtClaimIdentifiers.Rol, RefreshTokenIdentityName)
                        .RequireClaim(JwtClaimIdentifiers.DeviceNo)
                        .Build()
                },
                new CustomPolicy
                {
                    Name = SystemPolicy.EmailToken.GetDisplayName(),
                    Policy = new AuthorizationPolicyBuilder()
                        .RequireAuthenticatedUser()
                        .RequireClaim(JwtClaimIdentifiers.EmailToken)
                        .RequireClaim(JwtClaimIdentifiers.Id)
                        .Build()
                },
                new CustomPolicy
                {
                    Name = SystemPolicy.ResetPasswordToken.GetDisplayName(),
                    Policy = new AuthorizationPolicyBuilder()
                        .RequireAuthenticatedUser()
                        .RequireClaim(JwtClaimIdentifiers.ResetPasswordToken)
                        .RequireClaim(JwtClaimIdentifiers.Id)
                        .Build()
                }
            };

            return optionsPolicyList;
        }
    }
}
