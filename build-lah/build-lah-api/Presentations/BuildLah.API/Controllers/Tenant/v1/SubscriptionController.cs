using BuildLah.Api.Controllers;
using BuildLah.Api.Models;
using BuildLah.Subscription.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BuildLah.API.Controllers.Tenant.v1
{
    [Route("api/v1/tenant/subscription")]
    [Authorize]
    [ApiController]
    public class SubscriptionController : BaseApiController
    {
        private readonly ITenantWorkContext _workContext;
        private readonly ISubscriptionService _subscriptionService;

        public SubscriptionController(
            ISubscriptionService subscriptionService,
            ITenantWorkContext workContext
            )
        {
            _subscriptionService = subscriptionService;
            _workContext = workContext;
        }

        [Route("deactivate")]
        [HttpPut]
        public async Task<IActionResult> DeactivateSubscription()
        {
            var tenantId = _workContext.GetCurrentTenantId();
            var response = await _subscriptionService.DeactivateSubscriptionAsync(tenantId);
            return Result(response);
        }

        [Route("reactivate")]
        [HttpPut]
        public async Task<IActionResult> ReactivateSubscription()
        {
            var tenantId = _workContext.GetCurrentTenantId();
            var response = await _subscriptionService.ReactivateSubscriptionAsync(tenantId);
            return Result(response);
        }

        [Route("renew")]
        [HttpPut]
        public async Task<IActionResult> RenewSubscription([FromQuery] string tenantId)
        {
            // Need to implement token security for iPay88 integration in future
            var response = await _subscriptionService.RenewSubscriptionAsync(tenantId);
            return Result(response);
        }
    }
}
