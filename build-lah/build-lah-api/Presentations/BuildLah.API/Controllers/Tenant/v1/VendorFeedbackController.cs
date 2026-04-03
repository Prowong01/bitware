using BuildLah.Api.Controllers;
using BuildLah.Api.Models;
using BuildLah.ThirdParty.Dtos.CreateVendorFeedback;
using BuildLah.ThirdParty.Dtos.GetVendorFeedbackList;
using BuildLah.ThirdParty.Dtos.UpdateVendorFeedback;
using BuildLah.ThirdParty.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BuildLah.API.Controllers.Tenant.v1
{
    [Route("api/v1/tenant/vendor-feedback")]
    [Authorize]
    [ApiController]
    public class VendorFeedbackController : BaseApiController
    {
        private readonly IThirdPartyService _thirdPartyService;
        private readonly ITenantWorkContext _workContext;

        public VendorFeedbackController(IThirdPartyService thirdPartyService, ITenantWorkContext workContext)
        {
            _thirdPartyService = thirdPartyService;
            _workContext = workContext;
        }

        /// <summary>
        /// Get list of feedback for a vendor supplier
        /// </summary>
        /// <param name="request">Filter parameters including vendor supplier ID</param>
        /// <returns>List of vendor feedback</returns>
        [HttpGet]
        public async Task<IActionResult> GetVendorFeedbacks([FromQuery] GetVendorFeedbackListRequest request)
        {
            var result = await _thirdPartyService.GetVendorFeedbackListAsync(request);
            return Result(result);
        }

        /// <summary>
        /// Get vendor feedback by ID
        /// </summary>
        /// <param name="id">Feedback ID</param>
        /// <returns>Vendor feedback details</returns>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetVendorFeedbackById(Guid id)
        {
            var result = await _thirdPartyService.GetVendorFeedbackByIdAsync(id);
            return Result(result);
        }

        /// <summary>
        /// Create a new vendor feedback
        /// </summary>
        /// <param name="request">Feedback creation details</param>
        /// <returns>Created vendor feedback information</returns>
        [HttpPost]
        public async Task<IActionResult> CreateVendorFeedback([FromBody] CreateVendorFeedbackRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var result = await _thirdPartyService.CreateVendorFeedbackAsync(request, userId);
            return Result(result);
        }

        /// <summary>
        /// Update an existing vendor feedback
        /// </summary>
        /// <param name="request">Updated feedback details including ID</param>
        /// <returns>Updated vendor feedback information</returns>
        [HttpPut]
        public async Task<IActionResult> UpdateVendorFeedback([FromBody] UpdateVendorFeedbackRequest request)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var roles = _workContext.GetRoles();
            var isAdmin = roles != null && roles.Any(r => r.Equals("Admin", StringComparison.OrdinalIgnoreCase));

            var result = await _thirdPartyService.UpdateVendorFeedbackAsync(request, userId, isAdmin);
            return Result(result);
        }

        /// <summary>
        /// Delete a vendor feedback (soft delete)
        /// </summary>
        /// <param name="id">Feedback ID to delete</param>
        /// <returns>Success status</returns>
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteVendorFeedback(Guid id)
        {
            var userId = new Guid(_workContext.GetCurrentUserId());
            var roles = _workContext.GetRoles();
            var isAdmin = roles != null && roles.Any(r => r.Equals("Admin", StringComparison.OrdinalIgnoreCase));

            var result = await _thirdPartyService.DeleteVendorFeedbackAsync(id, userId, isAdmin);
            return Result(result);
        }
    }
}
