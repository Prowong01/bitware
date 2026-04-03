using Azure.Core;
using Azure.ResourceManager.Sql;
using BuildLah.AzureDatabaseService.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.AzureDatabaseService.Services
{
    public interface IAzureDatabaseService
    {
        Task<PoolResult> GetElasticPoolAsync(string poolName);
        Task<bool> DeleteElasticPoolAsync(string poolName);
        Task<PoolResult> CreateElasticPoolAsync(PoolCategory poolCategory);
        Task<string> CreateDatabaseAsync(string databaseName, string elasticPoolName);
        Task<bool> DeleteDatabaseAsync(string databaseName, string elasticPoolName);
    }
}
