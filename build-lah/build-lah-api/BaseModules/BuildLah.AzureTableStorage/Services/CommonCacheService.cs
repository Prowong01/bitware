using BuildLah.AzureTableStorage.Entities;
using BuildLah.AzureTableStorage.Repositories;
using BuildLah.Library.Constants;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.AzureTableStorage.Services
{
    public class CommonCacheService : ICommonCacheService
    {
        private readonly IAzureTableRepository _azureTableRepository;
        private readonly string _tableName;
        private readonly string _partitionKey; // use table name as partitionkey
        public CommonCacheService(IAzureTableRepository azureTableRepository,
            IConfiguration configuration)
        {
            _azureTableRepository = azureTableRepository;
            _partitionKey = configuration.GetSection(AppSettingConstants.CommonCacheTableName).Value;
            _tableName = configuration.GetSection(AppSettingConstants.CommonCacheTableName).Value;
        }

        public async Task<CommonCache> GetCache(string rowKey)
        {
            var result = await _azureTableRepository
                            .GetEntity<CommonCache>(_tableName, _partitionKey, rowKey);
            return result;
        }

        public async Task<bool> SetCache(string key, string value)
        {
            var result = await _azureTableRepository.CreateOrUpdate<CommonCache>(_tableName, new CommonCache()
            {
                PartitionKey = _partitionKey,
                CacheValue = value,
                RowKey = key,
                Timestamp = DateTime.UtcNow
            });
            return result;
        }

        public async Task<bool> DeleteCache(string rowKey)
        {
            var result = await _azureTableRepository.DeleteEntity<CommonCache>(_tableName, _partitionKey, rowKey);
            return result;
        }
    }
}
