using Azure;
using Azure.Core;
using Azure.Identity;
using Azure.ResourceManager;
using Azure.ResourceManager.Sql;
using Azure.ResourceManager.Sql.Models;
using BuildLah.AzureDatabaseService.Models;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.AzureDatabaseService.Services
{
    public class AzureDatabaseService : IAzureDatabaseService
    {
        private readonly ArmClient _armClient;
        private readonly string _subscriptionId;
        private readonly string _resourceGroupName; 
        private readonly string _sqlServerName;
        private readonly string _sqlServerAdminLogin;
        private readonly string _sqlServerAdminPassword;

        public AzureDatabaseService(IConfiguration configuration) {
            var tenantId = configuration["AzureAd:TenantId"];
            var clientId = configuration["AzureAd:ClientId"];
            var clientSecret = configuration["AzureAd:ClientSecret"];

            var credential = new ClientSecretCredential(tenantId, clientId, clientSecret);

            _armClient = new ArmClient(credential);

            _subscriptionId = configuration["AzureDatabaseServer:SubscriptionId"];
            _resourceGroupName = configuration["AzureDatabaseServer:ResourceGroupName"];
            _sqlServerName = configuration["AzureDatabaseServer:SqlServerName"];
            _sqlServerAdminLogin = configuration["AzureDatabaseServer:SqlServerAdminLogin"];
            _sqlServerAdminPassword = configuration["AzureDatabaseServer:SqlServerAdminPassword"];
        }

        public async Task<PoolResult> GetElasticPoolAsync(string poolName)
        {
            var sqlServer = GetSqlResources();
            var elasticPool = await sqlServer.GetElasticPools().GetAsync(poolName);

            var result = new PoolResult
            {
                PoolName = elasticPool.Value.Data.Name,
                ResourceIdentifier = elasticPool.Value.Data.Id,
            };

            return result;
        }

        public async Task<PoolResult> CreateElasticPoolAsync(PoolCategory poolCategory)
        {
            string poolName = Guid.NewGuid().ToString();
            var sqlServer = GetSqlResources();

            var elasticPoolData = new ElasticPoolData(AzureLocation.SoutheastAsia)
            {
                Sku = new SqlSku("BasicPool")
                {
                    Tier = "Basic",
                    Capacity = 50  // DTUs for Basic tier (valid values: 50, 100, 200, 300, 400, 800, 1200, 1600)
                },
                PerDatabaseSettings = new ElasticPoolPerDatabaseSettings
                {
                    MinCapacity = 5,
                    MaxCapacity = 5
                }
            };

            try
            {
                var elasticPool = await sqlServer.GetElasticPools().CreateOrUpdateAsync(
                    WaitUntil.Completed,
                    poolName,
                    elasticPoolData);

                var result = new PoolResult 
                { 
                    PoolName = elasticPool.Value.Data.Name,
                    ResourceIdentifier = elasticPool.Value.Data.Id,
                };

                return result;
            } 
            catch (Exception ex)
            {
                throw new Exception("Failed to create database pool");
            }
        }

        public async Task<string> CreateDatabaseAsync(string databaseName, string poolName)
        {
            var sqlServer = GetSqlResources();
            var databaseData = new SqlDatabaseData(AzureLocation.SoutheastAsia)
            {
                ElasticPoolId = (await GetElasticPoolAsync(poolName)).ResourceIdentifier
            };

            try
            {
                var database = await sqlServer.GetSqlDatabases().CreateOrUpdateAsync(
                    WaitUntil.Completed,
                    databaseName,
                    databaseData);

                string connectionString = $"Server=tcp:{_sqlServerName}.database.windows.net,1433;" +
                                          $"Initial Catalog={databaseName};" +
                                          "Persist Security Info=False;" +
                                          $"User ID={_sqlServerAdminLogin};" + // Replace with your username
                                          $"Password={_sqlServerAdminPassword};" + // Replace with your password
                                          "MultipleActiveResultSets=False;" +
                                          "Encrypt=True;" +
                                          "TrustServerCertificate=False;" +
                                          "Connection Timeout=30;";

                return connectionString;
            } 
            catch (Exception ex)
            {
                throw new Exception("Failed to create database");
            }
        }

        private SqlServerResource GetSqlResources()
        {
            var serverResourceId = SqlServerResource.CreateResourceIdentifier(_subscriptionId, _resourceGroupName, _sqlServerName);
            SqlServerResource sqlServer = _armClient.GetSqlServerResource(serverResourceId);
            return sqlServer;
        }

        public async Task<bool> DeleteElasticPoolAsync(string poolName)
        {
            var sqlServer = GetSqlResources();

            try
            {
                var elasticPool = await sqlServer.GetElasticPools().GetAsync(poolName);
                if (elasticPool.HasValue)
                {
                    await elasticPool.Value.DeleteAsync(WaitUntil.Completed);
                    return true;
                }
                return false;
            }
            catch (Exception ex)
            {
                throw new Exception("Failed to delete elastic pool", ex);
            }
        }

        public async Task<bool> DeleteDatabaseAsync(string databaseName, string elasticPoolName)
        {
            var sqlServer = GetSqlResources();
            try
            {
                var database = await sqlServer.GetSqlDatabases().GetAsync(databaseName);
                if (database.HasValue)
                {
                    await database.Value.DeleteAsync(WaitUntil.Completed);
                    return true;
                }
                return false;
            }
            catch (Exception ex)
            {
                throw new Exception("Failed to delete database", ex);
            }
        }
    }
}
