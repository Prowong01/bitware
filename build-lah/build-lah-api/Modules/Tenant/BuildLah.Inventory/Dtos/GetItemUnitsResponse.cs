using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Inventory.Dtos
{
    public class GetItemUnitsResponse
    {
        public Guid Id { get; set; }
        public string UnitName { get; set; }
        public string Unit { get; set; }
        public bool isActive { get; set; }
    }
}
