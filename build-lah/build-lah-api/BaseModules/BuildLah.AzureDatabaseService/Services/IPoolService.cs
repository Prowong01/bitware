using BuildLah.AzureDatabaseService.Domains;
using BuildLah.AzureDatabaseService.Models;
using BuildLah.Tenant.Dtos;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.AzureDatabaseService.Services
{
    public interface IPoolService
    {
        Task<Pool> GetAvailablePoolAsync(PoolCategory category, bool isReadOnly = true);
        Task<Pool> CreatePoolAsync(PoolCategory category);
        Task<PoolDatabase> CreateTenantDatabaseAsync(PoolCategory category, string databaseName, CreateTenantDatabaseModel model);
        Task<bool> DeactivateTenantDatabaseAsync(string databaseName);
    }
}
