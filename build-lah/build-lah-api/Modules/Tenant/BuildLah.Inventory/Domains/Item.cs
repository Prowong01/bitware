using BuildLah.Data.Core;
using BuildLah.Inventory.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Inventory.Domains
{
    public class Item : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public string Name { get; set; }
        public string Description { get; set; }
        public string Unit { get; set; }
        public decimal PricePerUnit { get; set; }
        public bool RateChangeable { get; set; }
        public bool? Tax { get; set; }
        public bool? ComplimentaryGift { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}
