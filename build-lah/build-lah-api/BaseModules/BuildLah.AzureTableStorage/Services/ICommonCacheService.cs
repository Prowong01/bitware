using BuildLah.AzureTableStorage.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.AzureTableStorage.Services
{
    public interface ICommonCacheService
    {
        Task<CommonCache> GetCache(string rowKey);
        Task<bool> SetCache(string key, string value);
        Task<bool> DeleteCache(string key);
    }
}
