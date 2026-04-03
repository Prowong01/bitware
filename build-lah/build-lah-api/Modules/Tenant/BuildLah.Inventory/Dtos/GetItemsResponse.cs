using BuildLah.Inventory.Domains;
using BuildLah.Inventory.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Inventory.Dtos
{
    public class GetItemsResponse
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public string Unit { get; set; }
        public decimal PricePerUnit { get; set; }
        public bool RateChangeable { get; set; }
        public bool? Tax { get; set; }
        public bool? ComplimentaryGift { get; set; }
    }
}
