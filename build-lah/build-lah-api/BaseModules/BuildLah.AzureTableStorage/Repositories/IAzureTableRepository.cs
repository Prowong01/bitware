using Microsoft.Azure.Cosmos.Table;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.AzureTableStorage.Repositories
{
    public interface IAzureTableRepository
    {
        Task<T> GetEntity<T>(string tableName, string partitionKey, string rowKey) where T : TableEntity;
        Task<bool> CreateOrUpdate<T>(string tableName, TableEntity myTableOperation);
        Task<bool> DeleteEntity<T>(string tableName, string partitionKey, string rowKey) where T : TableEntity;
    }
}
