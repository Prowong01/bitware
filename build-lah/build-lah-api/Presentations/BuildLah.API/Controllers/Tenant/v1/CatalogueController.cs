using BuildLah.Api.Controllers;
using BuildLah.Api.Models;
using BuildLah.ThirdParty.Dtos.CreateCatalogue;
using BuildLah.ThirdParty.Dtos.GetCatalogueList;
using BuildLah.ThirdParty.Dtos.UpdateCatalogue;
using BuildLah.ThirdParty.Dtos.BulkDeleteCatalogues;
using BuildLah.ThirdParty.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BuildLah.API.Controllers.Tenant.v1
{
    [Route("api/v1/tenant/catalogue")]
    [Authorize]
    [ApiController]
    public class CatalogueController : BaseApiController
    {
        private readonly IThirdPartyService _thirdPartyService;
        private readonly ITenantWorkContext _workContext;

        public CatalogueController(IThirdPartyService thirdPartyService, ITenantWorkContext workContext)
        {
            _thirdPartyService = thirdPartyService;
            _workContext = workContext;
        }

        /// <summary>
        /// Get list of catalogues for a vendor supplier
        /// </summary>
        /// <param name="request">Filter parameters including vendor supplier ID</param>
        /// <returns>List of catalogues</returns>
        [HttpGet]
        public async Task<IActionResult> GetCatalogues([FromQuery] GetCatalogueListRequest request)
        {
            var result = await _thirdPartyService.GetCatalogueListAsync(request);
            return Result(result);
        }

        /// <summary>
        /// Get catalogue by ID
        /// </summary>
        /// <param name="id">Catalogue ID</param>
        /// <returns>Catalogue details</returns>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetCatalogueById(Guid id)
        {
            var result = await _thirdPartyService.GetCatalogueByIdAsync(id);
            return Result(result);
        }

        /// <summary>
        /// Create a new catalogue with file upload
        /// </summary>
        /// <param name="request">Catalogue creation details including file</param>
        /// <returns>Created catalogue information</returns>
        [HttpPost]
        public async Task<IActionResult> CreateCatalogue([FromForm] CreateCatalogueRequest request)
        {
            var userId = _workContext.GetCurrentUserId();
            var userFullName = _workContext.GetCurrentUserFullName();
            var tenantId = _workContext.GetCurrentTenantId();
            var result = await _thirdPartyService.CreateCatalogueAsync(request, tenantId, userId, userFullName);
            return Result(result);
        }

        /// <summary>
        /// Update an existing catalogue
        /// </summary>
        /// <param name="request">Updated catalogue details including optional new file</param>
        /// <returns>Updated catalogue information</returns>
        [HttpPut]
        public async Task<IActionResult> UpdateCatalogue([FromForm] UpdateCatalogueRequest request)
        {
            var userId = _workContext.GetCurrentUserId();
            var userFullName = _workContext.GetCurrentUserFullName();
            var tenantId = _workContext.GetCurrentTenantId();
            var result = await _thirdPartyService.UpdateCatalogueAsync(request, tenantId, userId, userFullName);
            return Result(result);
        }

        /// <summary>
        /// Delete a catalogue (soft delete)
        /// </summary>
        /// <param name="id">Catalogue ID to delete</param>
        /// <returns>Success status</returns>
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCatalogue(Guid id)
        {
            var result = await _thirdPartyService.DeleteCatalogueAsync(id);
            return Result(result);
        }

        /// <summary>
        /// Delete multiple catalogues at once (bulk delete)
        /// </summary>
        /// <param name="request">Bulk delete request with list of catalogue IDs</param>
        /// <returns>Bulk delete results with success/failure status for each catalogue</returns>
        [HttpDelete("bulk")]
        public async Task<IActionResult> BulkDeleteCatalogues([FromBody] BulkDeleteCataloguesRequest request)
        {
            var result = await _thirdPartyService.BulkDeleteCataloguesAsync(request);
            return Result(result);
        }
    }
}
