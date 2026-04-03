using BuildLah.Data.Core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Product.Domains
{
    public class ProductCurrency : MasterEntityBase, IUpdateEntity, IMasterDeleteEntity
    {
        public decimal AdminPrice { get; set; }
        public decimal UserPrice { get; set; }
        public Product Product { get; set; }
        public Currency Currency { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}
