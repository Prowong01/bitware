using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.CacheServices.Models
{
    public class ConnectionStringCacheModel
    {
        public string ConnectionString { get; set; }
        public DateTime RetrievedAt { get; set; }
    }
}
