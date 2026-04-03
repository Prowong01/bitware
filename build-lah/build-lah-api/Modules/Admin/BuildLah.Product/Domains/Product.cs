using BuildLah.AzureDatabaseService.Models;
using BuildLah.Data.Core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Product.Domains
{
    public class Product : MasterEntityBase, IUpdateEntity, IMasterDeleteEntity
    {
        public string Name { get; set; }
        public string Description { get; set; }
        public PoolCategory PoolCategory { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}
