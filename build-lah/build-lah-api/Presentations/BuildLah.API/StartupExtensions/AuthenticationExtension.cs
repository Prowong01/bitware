using BuildLah.Api.Models;
using BuildLah.CacheServices.Models;
using BuildLah.CacheServices.Services;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Data.Core;
using BuildLah.Jwt.Models;
using BuildLah.Jwt.Services;
using BuildLah.Subscription.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Primitives;
using Microsoft.IdentityModel.Tokens;
using System.Net;
using System.Text.Json;

namespace BuildLah.API.StartupExtensions
{
    public static class AuthenticationExtension
    {
        private static readonly string ACCESSCONTROLEXPOSEHEADER = "Access-Control-Expose-Headers";
        private static readonly string TOKENEXPIRED = "token-expired";
        public static IServiceCollection AddCustomAuthentication(this IServiceCollection services, IConfiguration configuration)
        {
            // Use singleton fast performance as jwt need to be use always.
            services.AddSingleton<IJwtService, JwtService>();

            // Use IJwtServices
            var scopeFactory = services
                   .BuildServiceProvider()
                   .GetRequiredService<IServiceScopeFactory>();


            TokenValidationParameters masterTokenValidationParameters = null;
            TokenValidationParameters tenantTokenValidationParameters = null;
            IErrorMessages errorMessages = null;
            ICacheService cacheService = null;
            using (var scope = scopeFactory.CreateScope())
            {
                var provider = scope.ServiceProvider;
                var jwtServices = provider.GetRequiredService<IJwtService>();
                errorMessages = provider.GetRequiredService<IErrorMessages>();
                cacheService = provider.GetRequiredService<ICacheService>();

                // Get token validation from service
                masterTokenValidationParameters = jwtServices.GetTokenValidationParameters(true).Result;
                tenantTokenValidationParameters = jwtServices.GetTokenValidationParameters(false).Result;
                // Get custom policy
                services.AddAuthorization(configure =>
                {
                    // To make default authorization policy to accept multiple authentication schemes
                    // Please reference : https://docs.microsoft.com/en-us/aspnet/core/security/authorization/limitingidentitybyscheme?view=aspnetcore-5.0
                    // Add policy
                    foreach (var policy in jwtServices.GetPolicyOption())
                    {
                        configure.AddPolicy(policy.Name, policy.Policy);
                    }
                });
            }

            if (masterTokenValidationParameters == null || tenantTokenValidationParameters == null)// || policy == null)
            {
                throw new Exception("Failed to generate token validation parameter or policy");
            }

            services
                .AddAuthentication(options =>
                {
                    options.DefaultAuthenticateScheme = "MultiScheme";
                    options.DefaultChallengeScheme = "MultiScheme";
                })
                .AddCookie("Identity.Application")
                .AddPolicyScheme("MultiScheme", "Authorization Bearer or Cookie", configureOptions =>
                {
                    configureOptions.ForwardDefaultSelector = context =>
                    {
                        var scheme = DetermineJwtScheme(context);
                        return scheme == Scheme.Master ? "MasterJwtScheme" : "TenantJwtScheme";
                    };
                })
                .AddJwtBearer("MasterJwtScheme", configureOptions =>
                {
                    configureOptions.TokenValidationParameters = masterTokenValidationParameters;
                    configureOptions.Events = new JwtBearerEvents()
                    {
                        // When api received
                        OnMessageReceived = context =>
                        {
                            // Get Token from query string to handle callback api from 3rd party server
                            GetTokenFromQueryString(context);

                            return Task.CompletedTask;
                        },
                        // On token expiry handling
                        OnAuthenticationFailed = context =>
                        {
                            if (context.Exception.GetType() == typeof(SecurityTokenExpiredException))
                            {
                                if (context.Request.Path.HasValue && (!(context.Request.Path.Value.Contains("verifyEmail") || context.Request.Path.Value.Contains("resetPassword"))))
                                {
                                    // When jwt token expired then set header.
                                    SetExpiryHeader(context.Response);
                                }
                            }
                            return Task.CompletedTask;
                        },
                        OnTokenValidated = context =>
                        {
                            // Check whether the JWT needs to be refreshed immediately incase of any change in user status like ban/delete.
                            var jti = context.Principal.Claims.FirstOrDefault(e => e.Type == JwtClaimIdentifiers.Jti)?.Value;
                            if (!string.IsNullOrEmpty(jti))
                            {
                                var userLoginCache = cacheService.GetCache(jti).Result;
                                if (userLoginCache != null && !string.IsNullOrEmpty(userLoginCache.ErrorMsgName))
                                {
                                    context.Fail(userLoginCache.ErrorMsgName);
                                }
                            }
                            return Task.CompletedTask;
                        },
                        // Last process just before invoke back to user
                        OnChallenge = context =>
                        {
                            // custom error message to client
                            GenerateCustomErrorMessage(context, errorMessages);
                            return Task.CompletedTask;
                        }
                    };
                })
                .AddJwtBearer("TenantJwtScheme", configureOptions =>
                {
                    configureOptions.TokenValidationParameters = tenantTokenValidationParameters;
                    configureOptions.Events = new JwtBearerEvents()
                    {
                        // When api received
                        OnMessageReceived = context =>
                        {
                            // Get Token from query string to handle callback api from 3rd party server
                            GetTokenFromQueryString(context);

                            return Task.CompletedTask;
                        },
                        // On token expiry handling
                        OnAuthenticationFailed = context =>
                        {
                            if (context.Exception.GetType() == typeof(SecurityTokenExpiredException))
                            {
                                if (context.Request.Path.HasValue && (!(context.Request.Path.Value.Contains("verifyEmail") || context.Request.Path.Value.Contains("resetPassword"))))
                                {
                                    // When jwt token expired then set header.
                                    SetExpiryHeader(context.Response);
                                }
                            }
                            return Task.CompletedTask;
                        },
                        OnTokenValidated = async context =>
                        {
                            var provider = context.HttpContext.RequestServices;
                            var tenantResolver = provider.GetRequiredService<ITenantResolver>();

                            var claimsPrincipal = context.Principal;

                            // Check whether the JWT needs to be refreshed immediately incase of any change in user status like ban/delete.
                            var jti = claimsPrincipal?.Claims.FirstOrDefault(e => e.Type == JwtClaimIdentifiers.Jti)?.Value;
                            if (!string.IsNullOrEmpty(jti))
                            {
                                var userLoginCache = cacheService.GetCache(jti).Result;
                                if (userLoginCache != null && !string.IsNullOrEmpty(userLoginCache.ErrorMsgName))
                                {
                                    context.Fail(userLoginCache.ErrorMsgName);
                                }
                            }

                            // Setup tenant DB Context
                            var tenantId = claimsPrincipal?.Claims.FirstOrDefault(e => e.Type == JwtClaimIdentifiers.TenantId)?.Value;
                            if (string.IsNullOrEmpty(tenantId))
                            {
                                context.Fail("Tenant not found or invalid.");
                                return;
                            }

                            var connectionString = await tenantResolver.GetConnectionString(tenantId);

                            if (string.IsNullOrEmpty(connectionString))
                            {
                                context.Fail("Tenant not found or invalid.");
                                return;
                            }

                            context.HttpContext.Items["TenantConnectionString"] = connectionString;
                        },
                        // Last process just before invoke back to user
                        OnChallenge = context =>
                        {
                            // custom error message to client
                            GenerateCustomErrorMessage(context, errorMessages);
                            return Task.CompletedTask;
                        }
                    };
                });

            return services;
        }

        private static async Task<AuthenticationCacheModel> IsInCacheList(ICacheService cacheService, string jti)
        {
            return await cacheService.GetCache<AuthenticationCacheModel>(jti);
        }

        private static void GenerateCustomErrorMessage(JwtBearerChallengeContext context, IErrorMessages errorMessages)
        {
            if (!string.IsNullOrEmpty(context.Error))
            {
                // Need to handle bearer token custom expiry message
                if (context.AuthenticateFailure.GetType() == typeof(SecurityTokenExpiredException))
                {
                    var error = new Error();
                    if (context.Request.Path.Value.Contains("verifyEmail"))
                        error = errorMessages.Unauthorized(ErrorCode.ERR_VERIFY_EMAIL_TOKEN_EXPIRED.ToString());
                    else if (context.Request.Path.Value.Contains("resetPassword"))
                        error = errorMessages.Unauthorized(ErrorCode.ERR_RESET_PASSWORD_TOKEN_EXPIRED.ToString());
                    else
                        error = errorMessages.Unauthorized(ErrorCode.TOKEN_EXPIRED_ERROR.ToString());

                    SetResponseMessage(context, error);
                }
                else if (context.AuthenticateFailure.GetType() == typeof(SecurityTokenSignatureKeyNotFoundException))
                {
                    var invalidTokenError = errorMessages.Unauthorized(ErrorCode.AUTHORIZATION_REQUIRED_INVALID_TOKEN.ToString());
                    SetResponseMessage(context, invalidTokenError);
                }
                else
                {
                    if (context.AuthenticateFailure != null && !string.IsNullOrEmpty(context.AuthenticateFailure.Message))
                    {
                        var error = errorMessages.Unauthorized(context.AuthenticateFailure.Message);
                        if (error != null)
                        {
                            SetResponseMessage(context, error);
                        }
                    }
                    else
                    {
                        var invalidTokenError = errorMessages.Unauthorized(ErrorCode.AUTHORIZATION_REQUIRED_INVALID_TOKEN.ToString());
                        SetResponseMessage(context, invalidTokenError);
                    }
                }
            }
        }
        private static void SetResponseMessage(JwtBearerChallengeContext context, Error error)
        {
            // Important: Ignore existing error. Do not remove
            context.HandleResponse();
            if (error.StatusCode == StatusCodes.Status401Unauthorized)
            {
                // 401 must add WWW-Authenticate header
                context.Response.Headers.Add("WWW-Authenticate", string.Format("Bearer error = \"{0}\", error_description = \"{1}\"", context.Error, context.ErrorDescription));
            }
            context.Response.ContentType = "application/json";
            context.Response.StatusCode = error.StatusCode;
            var serializeOptions = new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            };
            context.Response.WriteAsync(JsonSerializer.Serialize(new { Error = error }, serializeOptions));
        }

        private static void SetExpiryHeader(HttpResponse response)
        {
            response.Headers.Append(ACCESSCONTROLEXPOSEHEADER, new StringValues(TOKENEXPIRED));
            if (!response.Headers.ContainsKey(TOKENEXPIRED))
            {
                response.Headers.Add(TOKENEXPIRED, "true");
            }
        }

        private static void GetTokenFromQueryString(MessageReceivedContext context)
        {
            // Get access token from query param for callback api use only
            if (context.Request.Path.HasValue && context.Request.Path.Value.Contains("callback") && context.Request.Query.ContainsKey("access_token"))
            {
                var value = context.Request.Query["access_token"];
                if (!string.IsNullOrEmpty(value))
                {
                    context.Token = value;
                }
            }
        }

        // Helper method to determine JWT scheme based on token content or endpoint
        private static Scheme DetermineJwtScheme(HttpContext context)
        {
            try
            {
                // Method 1: Check endpoint path
                var path = context.Request.Path.Value?.ToLower();
                if (path != null)
                {
                    if (path.StartsWith("/api/v1/master/") || path.Contains("/master/"))
                    {
                        return Scheme.Master;
                    }
                    if (path.StartsWith("/api/v1/tenant/") || path.Contains("/tenant/"))
                    {
                        return Scheme.Tenant;
                    }
                }

                return Scheme.Tenant;
            }
            catch
            {
                // If token parsing fails, default to tenant scheme
                return Scheme.Tenant;
            }
        }
    }
}
