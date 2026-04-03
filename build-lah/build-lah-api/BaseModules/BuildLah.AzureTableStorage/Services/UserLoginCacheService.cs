using BuildLah.AzureTableStorage.Entities;
using BuildLah.AzureTableStorage.Models;
using BuildLah.AzureTableStorage.Repositories;
using BuildLah.Library.Constants;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.AzureTableStorage.Services
{
    public class UserLoginCacheService : IUserLoginCacheService
    {
        private readonly IAzureTableRepository _azureTableRepository;
        private readonly string _tableName;
        private readonly string _partitionKey; // use table name as partitionkey
        public UserLoginCacheService(IAzureTableRepository azureTableRepository,
            IOptionsMonitor<ProjectDefaultSettings> projectDefaultSettings
            )
        {
            _azureTableRepository = azureTableRepository;
            _partitionKey = projectDefaultSettings.CurrentValue.IsSingleDeviceLogin.UserLoginCacheTableName;
            _tableName = projectDefaultSettings.CurrentValue.IsSingleDeviceLogin.UserLoginCacheTableName;
        }

        public async Task<UserLoginCache> GetUserLoginCache(string rowKey)
        {
            var result = await _azureTableRepository
                            .GetEntity<UserLoginCache>(_tableName, _partitionKey, rowKey);
            return result;
        }

        public async Task<bool> CreateOrUpdateUserLoginCache(UserLoginCacheRequestModel request)
        {
            var result = await _azureTableRepository.CreateOrUpdate<UserLoginCache>(_tableName, new UserLoginCache()
            {
                PartitionKey = _partitionKey,
                DeviceId = request.DeviceId,
                ErrorMsgName = request.ErrorMsgName,
                RowKey = request.RowKey,
                Timestamp = DateTime.UtcNow,
                ExpiryTimestamp = request.ExpiryTimestamp
            });
            return result;
        }
    }
}
