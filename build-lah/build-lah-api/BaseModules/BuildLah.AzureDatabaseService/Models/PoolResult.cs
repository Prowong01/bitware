using Azure.Core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.AzureDatabaseService.Models
{
    public class PoolResult
    {
        public string PoolName { get; set; }
        public ResourceIdentifier ResourceIdentifier { get; set; }
    }
}
