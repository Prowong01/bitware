using BuildLah.CacheServices.Models;
using BuildLah.CacheServices.Services;
using BuildLah.Commons;
using BuildLah.Data.Core;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Subscription.Services
{
    public class TenantResolver : ITenantResolver
    {
        private readonly IMasterUnitOfWork _masterUow;
        private readonly IErrorMessages _errorMessages;
        private readonly IRedisCacheService _redisCacheService;

        public TenantResolver(
            IMasterUnitOfWork masterUow,
            IErrorMessages errorMessages,
            IRedisCacheService redisCacheService
            )
        {
            _masterUow = masterUow;
            _errorMessages = errorMessages;
            _redisCacheService = redisCacheService;
        }

        public async Task<string> GetConnectionString(string tenantId)
        {
            if (Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") != "Development")
            {
                var cache = await _redisCacheService.GetCache(tenantId);

                if (cache != null && !string.IsNullOrEmpty(cache.ConnectionString))
                {
                    return cache.ConnectionString;
                }
            }

            var queryResult = await _masterUow.GetRepository<Domains.Subscription>().Table(true)
                .Include(e => e.PoolDatabase)
                .FirstOrDefaultAsync(e => e.TenantId == tenantId);

            var connectionString = queryResult?.PoolDatabase?.ConnectionString ?? "";

            try
            {
                if (Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") != "Development")
                {
                    var result = await _redisCacheService.SetCache(tenantId, new ConnectionStringCacheModel { ConnectionString = connectionString, RetrievedAt = DateTime.UtcNow }, TimeSpan.FromMinutes(30));
                }
            } 
            catch (Exception ex)
            {
                throw new Exception("");
            }
            

            return connectionString;
        }
    }
}
