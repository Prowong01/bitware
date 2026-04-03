using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Inventory.Models
{
    public class ExportItemModel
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
    }
}
