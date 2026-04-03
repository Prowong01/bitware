using BuildLah.Api.Controllers;
using BuildLah.Product.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BuildLah.API.Controllers.Tenant.v1
{
    [Route("api/v1/tenant/product")]
    [Authorize]
    [ApiController]
    public class ProductController : BaseApiController
    {
        private readonly IProductService _productService;

        public ProductController(IProductService productService)
        {
            _productService = productService;
        }

        [AllowAnonymous]
        [HttpGet]
        public async Task<IActionResult> GetProductsByCountryCode([FromQuery] string countryCode)
        {
            var response = await _productService.GetProductListByCountryCode(countryCode);
            return Result(response);
        }
    }
}
