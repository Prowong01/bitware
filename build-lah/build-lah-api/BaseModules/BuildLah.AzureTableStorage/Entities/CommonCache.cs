using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.AzureTableStorage.Entities
{
    public class CommonCache : BaseTableEntity
    {
        public string CacheValue { get; set; }
    }
}
