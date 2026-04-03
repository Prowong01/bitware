using BuildLah.Api.Controllers;
using BuildLah.Api.Models;
using BuildLah.Lead.Models;
using BuildLah.Lead.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BuildLah.API.Controllers.Tenant.v1
{
    [Route("api/v1/tenant/lead")]
    [Authorize]
    [ApiController]
    public class LeadController : BaseApiController
    {
        private readonly ILeadService _leadService;
        private readonly ITenantWorkContext _workContext;

        public LeadController(
            ILeadService leadService,
            ITenantWorkContext workContext)
        {
            _leadService = leadService;
            _workContext = workContext;
        }

        [HttpPost]
        public async Task<IActionResult> CreateLead([FromBody] CreateLeadRequest model)
        {
            var response = await _leadService.CreateLeadAsync(model);
            return Result(response);
        }

        [HttpDelete("{leadId}")]
        public async Task<IActionResult> DeleteLead([FromRoute] Guid leadId)
        {
            var response = await _leadService.DeleteLeadAsync(leadId);
            return Result(response);
        }

        [HttpGet]
        public async Task<IActionResult> GetLeads([FromQuery] GetLeadsRequest model)
        {
            var response = await _leadService.GetLeadsAsync(model);
            return Result(response);
        }

        [HttpGet("all")]
        public async Task<IActionResult> GetAllActiveLeads()
        {
            var response = await _leadService.GetAllActiveLeadsAsync();
            return Result(response);
        }

        [HttpGet("{leadId}")]
        public async Task<IActionResult> GetLeadById([FromRoute] Guid leadId)
        {
            var response = await _leadService.GetLeadByIdAsync(leadId);
            return Result(response);
        }

        [HttpPut("{leadId}")]
        public async Task<IActionResult> UpdateLead([FromRoute] Guid leadId, [FromBody] UpdateLeadRequest model)
        {
            model.Id = leadId;
            var response = await _leadService.UpdateLeadAsync(model);
            return Result(response);
        }

        [HttpGet("{leadId}/activities")]
        public async Task<IActionResult> GetLeadActivities([FromRoute] Guid leadId, [FromQuery] GetLeadActivitiesRequest model)
        {
            model.LeadId = leadId;

            var response = await _leadService.GetLeadActivitiesAsync(model);
            return Result(response);
        }

        [HttpPost("{leadId}/activities")]
        public async Task<IActionResult> CreateLeadActivity([FromRoute] Guid leadId, [FromBody] CreateLeadActivityRequest model)
        {
            var response = await _leadService.CreateLeadActivityAsync(leadId, model);
            return Result(response);
        }

        [HttpGet("activities/{activityId}")]
        public async Task<IActionResult> GetLeadActivityById([FromRoute] Guid activityId)
        {
            var response = await _leadService.GetLeadActivityByIdAsync(activityId);
            return Result(response);
        }

        [HttpPut("activities/{activityId}")]
        public async Task<IActionResult> UpdateLeadActivity([FromRoute] Guid activityId, [FromBody] UpdateLeadActivityRequest model)
        {
            model.Id = activityId;

            var response = await _leadService.UpdateLeadActivityAsync(model);
            return Result(response);
        }

        [HttpDelete("activities/{activityId}")]
        public async Task<IActionResult> DeleteLeadActivity([FromRoute] Guid activityId)
        {
            var response = await _leadService.DeleteLeadActivityAsync(activityId);
            return Result(response);
        }

        [HttpPost("export")]
        public async Task<IActionResult> ExportLeads([FromBody] GetLeadsRequest model)
        {
            var response = await _leadService.ExportLeadsAsync(model);
            if (response.Result == Commons.Result.Succeeded)
            {
                return File(response.Data, "application/octet-stream", "leads_export.xlsx");
            }
            return Result(response);
        }

        /// <summary>
        /// Transfer lead to a different handler (Person In Charge)
        /// </summary>
        [HttpPut("{leadId}/transfer")]
        public async Task<IActionResult> TransferLead([FromRoute] Guid leadId, [FromBody] TransferLeadRequest request)
        {
            var response = await _leadService.TransferLeadAsync(leadId, request);
            return Result(response);
        }
    }
}