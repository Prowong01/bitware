using BuildLah.Data.Core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.AzureDatabaseService.Domains
{
    public class PoolDatabase: MasterEntityBase, IUpdateEntity, IMasterDeleteEntity
    {
        public string DatabaseName { get; set; }
        public string ConnectionString { get; set; }
        public Pool Pool { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}
