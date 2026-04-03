using BuildLah.CacheServices.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.CacheServices.Services
{
    public interface ICacheService
    {
        Task<T> GetCache<T>(string key);
        Task<bool> SetCache<T>(string key, T value, TimeSpan expiredTs);
        // For authentication cache
        Task<bool> SetCache(string key, AuthenticationCacheModel model, TimeSpan expiredTs);
        Task<AuthenticationCacheModel> GetCache(string key);
    }
}
