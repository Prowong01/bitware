using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Product.Dtos
{
    public class GetProductListByCountryCodeResponse
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public decimal AdminPrice { get; set; }
        public decimal UserPrice { get; set; }
    }
}
