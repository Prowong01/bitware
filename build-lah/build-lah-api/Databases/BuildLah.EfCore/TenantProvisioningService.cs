using BuildLah.Data.Core;
using BuildLah.Library.Core;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.EfCore
{
    public class TenantProvisioningService : ITenantProvisioningService
    {
        private readonly IMasterUnitOfWork _masterUow;

        public TenantProvisioningService(IMasterUnitOfWork masterUow)
        {
            _masterUow = masterUow;
        }

        public async Task CreateTenantDatabaseAsync(string tenantId)
        {
            string dbName = $"Tenant_{tenantId}";
            string elasticPoolName = await GetElasticPoolNameAsync();
            string tenantDbConnectionString = await CreateTenantDatabaseAsync();

            var optionBuilder = new DbContextOptionsBuilder<TenantDbContext>();
            optionBuilder.UseSqlServer(tenantDbConnectionString);

            using var tenantContext = new TenantDbContext(optionBuilder.Options);
            await tenantContext.Database.MigrateAsync();

            await SeedInitialDataAsync();
        }
        
        public async Task<string> GetElasticPoolNameAsync()
        {
            return "";
        }

        public async Task<string> CreateTenantDatabaseAsync()
        {
            return "";
        }

        public async Task SeedInitialDataAsync()
        {

        }
    }
}
