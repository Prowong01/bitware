using BuildLah.Api.Controllers;
using BuildLah.Api.Models;
using BuildLah.Tenant.Dtos;
using BuildLah.Tenant.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BuildLah.API.Controllers.Tenant.v1
{
    [Route("api/v1/tenant")]
    [Authorize]
    [ApiController]
    public class TenantController : BaseApiController
    {
        private readonly ITenantWorkContext _workContext;
        private readonly ITenantService _tenantService;

        public TenantController(
            ITenantWorkContext workContext,
            ITenantService tenantService
            )
        {
            _workContext = workContext;
            _tenantService = tenantService;
        }

        [Route("{id}")]
        [HttpGet]
        public async Task<IActionResult> GetTenantUserProfile(string id)
        {
            var response = await _tenantService.GetUserProfileByIdAsync(id);
            return Result(response);
        }

        /// <summary>
        /// Update company profile for current tenant
        /// </summary>
        [Route("{id}")]
        [HttpPut]
        public async Task<IActionResult> UpdateUserProfile([FromRoute] string id, [FromBody] UpdateUserProfileRequest request)
        {
            var response = await _tenantService.UpdateUserProfileAsync(id, request);
            return Result(response);
        }

        [Route("users/all")]
        [HttpGet]
        public async Task<IActionResult> GetAllUsers()
        {
            var response = await _tenantService.GetAllUsersAsync();
            return Result(response);
        }

        [Route("search")]
        [HttpGet]
        public async Task<IActionResult> SearchUsers([FromQuery] SearchUsersRequest request)
        {
            var response = await _tenantService.SearchUsersAsync(request);
            return Result(response);
        }

        /// <summary>
        /// Get company profile for current tenant
        /// </summary>
        [Route("company-profile")]
        [HttpGet]
        public async Task<IActionResult> GetCompanyProfile()
        {
            var response = await _tenantService.GetCompanyProfileAsync();
            return Result(response);
        }

        /// <summary>
        /// Update company profile for current tenant
        /// </summary>
        [Route("company-profile")]
        [HttpPut]
        public async Task<IActionResult> UpdateCompanyProfile([FromBody] UpdateCompanyProfileRequest request)
        {
            var response = await _tenantService.UpdateCompanyProfileAsync(request);
            return Result(response);
        }
    }
}
