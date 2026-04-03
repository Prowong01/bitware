using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.DependencyInjection;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using System;


namespace BuildLah.Api.Attributes
{
    /// <summary>
    /// Custom action attribute manually for rate limit options. if generate rules at appsettings cannot fullfill requirement
    /// </summary>
    [AttributeUsage(AttributeTargets.Method)]
    public class CustomRateLimitAttribute : ActionFilterAttribute
    {
        private int Count { get; set; } = 60;
        private int Hours { get; set; } = 1;
        public string Name { get; set; }

        private static MemoryCache Cache { get; } = new MemoryCache(new MemoryCacheOptions());

        public override void OnActionExecuting(ActionExecutingContext context)
        {
            var svc = context.HttpContext.RequestServices;
            var errorMessage = svc.GetService<IErrorMessages>();
            var ipAddress = context.HttpContext.Request.HttpContext.Connection.RemoteIpAddress;
            var memoryCacheKey = $"{Name}-{ipAddress}";
            var countKey = memoryCacheKey + "_count";
            var cnt = 1;
            var cacheEntryOptions = new MemoryCacheEntryOptions()
                    .SetAbsoluteExpiration(TimeSpan.FromHours(Hours));


            if (!Cache.TryGetValue(memoryCacheKey, out bool entry))
            {
                Cache.Set(memoryCacheKey, true, cacheEntryOptions);
                Cache.Set(countKey, cnt, cacheEntryOptions);
            }
            else
            {
                cnt = (int)Cache.Get(countKey) + 1;
                Cache.Set(countKey, cnt, cacheEntryOptions);
            }

            if (cnt > Count)
            {
                var errorMsg = errorMessage.TooManyRequest(ErrorCode.TOO_MANY_REQUEST.ToString());
                context.Result = new ObjectResult(errorMsg)
                {
                    StatusCode = errorMsg.StatusCode
                };
            }

            base.OnActionExecuting(context);
        }
    }
}
