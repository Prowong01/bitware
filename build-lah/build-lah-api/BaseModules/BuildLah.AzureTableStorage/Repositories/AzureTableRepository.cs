using BuildLah.AzureTableStorage.Entities;
using BuildLah.Library.Constants;
using Microsoft.Azure.Cosmos.Table;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.AzureTableStorage.Repositories
{
    public class AzureTableRepository : IAzureTableRepository
    {
        public CloudTableClient AzureTableClient { get; }
        public AzureTableRepository(IConfiguration configuration)
        {
            string connectionString = configuration.GetConnectionString(StorageConstants.LoginCacheConnectionString);
            var storageAccount = CloudStorageAccount.Parse(connectionString);
            AzureTableClient = storageAccount.CreateCloudTableClient();
        }

        public async Task<T> GetEntity<T>(string tableName, string partitionKey, string rowKey) where T : TableEntity
        {
            CloudTable _linkTable = AzureTableClient.GetTableReference(tableName);
            if (!_linkTable.Exists())
            {
                _linkTable.CreateIfNotExists();
            }
            TableOperation retrieveOperation = TableOperation.Retrieve<T>(partitionKey, rowKey);
            TableResult retrievedResult = await _linkTable.ExecuteAsync(retrieveOperation);
            return (T)retrievedResult.Result;
        }

        public async Task<bool> CreateOrUpdate<T>(string tableName, TableEntity myTableOperation)
        {
            var operation = TableOperation.InsertOrReplace(myTableOperation);
            CloudTable _linkTable = AzureTableClient.GetTableReference(tableName);
            var result = await _linkTable.ExecuteAsync(operation);
            return result.HttpStatusCode == 204;
        }

        public static async Task SeedTable(string connectionString)
        {
            var entities = AppDomain.CurrentDomain.GetAssemblies()
                       .SelectMany(assembly => assembly.GetTypes())
                       .Where(type => type.IsSubclassOf(typeof(BaseTableEntity)));

            var storageAccount = CloudStorageAccount.Parse(connectionString);
            var azureTableClient = storageAccount.CreateCloudTableClient();
            foreach (var entity in entities)
            {
                CloudTable _linkTable = azureTableClient.GetTableReference(entity.Name);
                await _linkTable.CreateIfNotExistsAsync();
            }
        }

        public async Task<bool> DeleteEntity<T>(string tableName, string partitionKey, string rowKey) where T : TableEntity
        {
            CloudTable _linkTable = AzureTableClient.GetTableReference(tableName);
            if (!_linkTable.Exists())
            {
                return false;
            }
            TableOperation retrieveOperation = TableOperation.Retrieve<T>(partitionKey, rowKey);
            TableResult retrievedResult = await _linkTable.ExecuteAsync(retrieveOperation);
            if (retrievedResult.Result == null)
            {
                return false; // Entity not found
            }
            T deleteEntity = (T)retrievedResult.Result;
            TableOperation deleteOperation = TableOperation.Delete(deleteEntity);
            await _linkTable.ExecuteAsync(deleteOperation);
            return true;
        }
    }
}
