using BuildLah.CacheServices.Models;
using StackExchange.Redis;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.CacheServices.Services
{
    public interface IRedisCacheService
    {
        Task<T> GetCache<T>(string key);
        Task<bool> SetCache<T>(string key, T value, TimeSpan expiredTs);
        // For authentication cache
        Task<bool> SetCache(string key, ConnectionStringCacheModel model, TimeSpan expiredTs);
        Task<ConnectionStringCacheModel> GetCache(string key);
        IConnectionMultiplexer Connection { get; }
        void ForceReconnect();
    }
}
