using AspNetCoreRateLimit;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Newtonsoft.Json;
using BuildLah.Commons;

namespace BuildLah.API.Middlewares
{
    public class CustomIpRateLimitMiddleware : IpRateLimitMiddleware
    {
        private readonly RateLimitOptions _options;
        private readonly IErrorMessages _errorMessages;
        public CustomIpRateLimitMiddleware(RequestDelegate next,
            IOptions<IpRateLimitOptions> options,
            IProcessingStrategy processingStrategy,
            IRateLimitCounterStore counterStore,
            IIpPolicyStore policyStore,
            IRateLimitConfiguration config,
            ILogger<IpRateLimitMiddleware> logger,
            IErrorMessages errorMessages) : base(next, processingStrategy, options, policyStore, config, logger)
        {
            _errorMessages = errorMessages;
            _options = options.Value;
        }

        /// <summary>
        /// Add override function to configure header Retry-After when header set to disable
        /// </summary>
        /// <param name="httpContext"></param>
        /// <param name="rule"></param>
        /// <param name="retryAfter"></param>
        /// <returns></returns>
        public override Task ReturnQuotaExceededResponse(HttpContext httpContext, RateLimitRule rule, string retryAfter)
        {
            httpContext.Response.Headers["Retry-After"] = retryAfter;
            return base.ReturnQuotaExceededResponse(httpContext, rule, retryAfter);
        }
    }
}
