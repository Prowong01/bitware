using BuildLah.AzureTableStorage.Services;
using BuildLah.CacheServices.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

namespace BuildLah.CacheServices.Services
{
    public class AzureTableStorageCacheService : ICacheService 
    {
        private readonly ICommonCacheService _commonCacheService;
        private readonly IUserLoginCacheService _userLoginCacheService;
        public AzureTableStorageCacheService(ICommonCacheService commonCacheService, IUserLoginCacheService userLoginCacheService)
        {
            _commonCacheService = commonCacheService;
            _userLoginCacheService = userLoginCacheService;
        }

        public async Task<bool> SetCache<T>(string key, T value, TimeSpan expiredTs)
        {
            // TODO: if want to set expired timespan
            if (value != null)
            {
                return await _commonCacheService.SetCache(key, JsonSerializer.Serialize(value));
            }
            return false;
        }

        public async Task<T> GetCache<T>(string key)
        {
            if (string.IsNullOrEmpty(key))
            {
                return default;
            }

            var value = await _commonCacheService.GetCache(key);

            if (value == null)
            {
                return default;
            }

            return JsonSerializer.Deserialize<T>(value.CacheValue);
        }

        public async Task<bool> SetCache(string key, AuthenticationCacheModel model, TimeSpan expiredTs)
        {
            return await _userLoginCacheService.CreateOrUpdateUserLoginCache(new AzureTableStorage.Models.UserLoginCacheRequestModel()
            {
                DeviceId = model.DeviceId,
                ErrorMsgName = model.ErrorMsgName,
                ExpiryTimestamp = DateTime.UtcNow + expiredTs,
                RowKey = key

            });
        }

        public async Task<AuthenticationCacheModel> GetCache(string key)
        {
            var result = await _userLoginCacheService.GetUserLoginCache(key);
            if (result != null)
            {
                var cache = new AuthenticationCacheModel()
                {
                    DeviceId = result.DeviceId,
                    ErrorMsgName = result.ErrorMsgName
                };
                return cache;
            }
            return null;
        }
    }
}
