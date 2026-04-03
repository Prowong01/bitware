using AutoMapper;
using BuildLah.Commons;
using BuildLah.Data.Core;
using BuildLah.Product.Domains;
using BuildLah.Product.Dtos;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Product.Services
{
    public class ProductService : IProductService
    {
        private readonly IMasterUnitOfWork _masterUow;
        private readonly IMapper _mapper;

        public ProductService(
            IMasterUnitOfWork masterUow,
            IMapper mapper
        )
        {
            _masterUow = masterUow;
            _mapper = mapper;
        }

        public async Task<ServiceResponse<List<GetProductListByCountryCodeResponse>>> GetProductListByCountryCode(string countryCode)
        {
            var serviceResponse = new ServiceResponse<List<GetProductListByCountryCodeResponse>>();

            var products = await _masterUow.GetRepository<ProductCurrency>().Table(true)
                .Include(e => e.Currency)
                .Include(e => e.Product)
                .Where(e => e.Currency.CountryCode == countryCode)
                .ToListAsync();

            var result = _mapper.Map<List<GetProductListByCountryCodeResponse>>(products);
            serviceResponse.Data = result;

            return serviceResponse;
        }
    }
}
