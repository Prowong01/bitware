using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Data.Core;
using BuildLah.Subscription.Domains;
using BuildLah.Subscription.Models;
using BuildLah.Subscription.Services;
using Microsoft.EntityFrameworkCore;

namespace BuildLah.API.Middlewares
{
    public class TenantMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly IConfiguration _configuration;
        private readonly IServiceScopeFactory _scopeFactory;
        public TenantMiddleware(RequestDelegate next, IConfiguration configuration, IServiceScopeFactory scopeFactory)
        {
            _next = next;
            _configuration = configuration;
            _scopeFactory = scopeFactory;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            using (var scope = _scopeFactory.CreateScope())
            {
                var masterUow = scope.ServiceProvider.GetRequiredService<IMasterUnitOfWork>();

                if (context.Request.Headers.TryGetValue("X-Tenant-ID", out var tenantId))
                {
                    string tenantIdStr = tenantId.ToString();
                    // Assuming you get connection string from configuration by tenantId
                    var preSubscription = await masterUow.GetRepository<PreSubscription>()
                       .Table(true)
                       .FirstOrDefaultAsync(x => x.TenantId == tenantIdStr);

                    if (preSubscription != null && preSubscription.Status != PreSubscriptionStatus.Completed)
                    {
                        await _next(context);
                        return;
                    }

                    var result = await masterUow.GetRepository<Subscription.Domains.Subscription>().Table(true)
                        .Include(e => e.PoolDatabase)
                        .FirstOrDefaultAsync(e => e.TenantId == tenantIdStr);

                    var connectionString = result?.PoolDatabase?.ConnectionString ?? "";

                    if (!string.IsNullOrEmpty(connectionString))
                    {
                        context.Items["TenantConnectionString"] = connectionString;
                    }
                }
            }

            await _next(context);
        }
    }
}
