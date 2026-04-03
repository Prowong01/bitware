using BuildLah.AzureDatabaseService.Models;
using BuildLah.Data.Core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.AzureDatabaseService.Domains
{
    public class Pool : MasterEntityBase, IUpdateEntity, IMasterDeleteEntity
    {
        public string PoolResourceId { get; set; }
        public string PoolName { get; set; }
        public PoolCategory PoolCategory { get; set; }
        public int DatabaseCount { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}
