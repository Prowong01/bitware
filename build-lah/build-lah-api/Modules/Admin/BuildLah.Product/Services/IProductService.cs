using BuildLah.Commons;
using BuildLah.Product.Dtos;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Product.Services
{
    public interface IProductService
    {
        Task<ServiceResponse<List<GetProductListByCountryCodeResponse>>> GetProductListByCountryCode(string countryCode);
    }
}
