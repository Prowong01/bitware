using BuildLah.AzureTableStorage.Entities;
using BuildLah.AzureTableStorage.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.AzureTableStorage.Services
{
    public interface IUserLoginCacheService
    {
        Task<UserLoginCache> GetUserLoginCache(string rowKey);
        Task<bool> CreateOrUpdateUserLoginCache(UserLoginCacheRequestModel request);
    }
}
