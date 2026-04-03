using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Inventory.Dtos
{
    public class CreateCategoryRequest
    {
        public string Name { get; set; }
        public int DisplayOrder { get; set; }
    }
}
