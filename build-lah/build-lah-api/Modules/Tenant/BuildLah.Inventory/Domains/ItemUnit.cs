using BuildLah.Data.Core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Inventory.Domains
{
    public class ItemUnit : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public string UnitName { get; set; }
        public string Unit { get; set; }
        public bool isActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}
