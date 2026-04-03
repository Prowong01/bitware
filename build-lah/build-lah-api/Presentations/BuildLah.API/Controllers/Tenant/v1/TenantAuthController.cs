using BuildLah.Api.Attributes;
using BuildLah.Api.Controllers;
using BuildLah.Api.Models;
using BuildLah.Authentication.Dtos;
using BuildLah.Authentication.Services;
using BuildLah.Jwt.Models;
using BuildLah.Subscription.Services;
using BuildLah.Tenant.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BuildLah.API.Controllers.Tenant.v1
{
    [Route("api/v1/tenant/auth")]
    [Authorize]
    [ApiController]
    public class TenantAuthController : BaseApiController
    {
        private readonly ITenantAuthenticationService _authService;
        private readonly ITenantWorkContext _workContext;
        private readonly ISubscriptionService _subscriptionService;

        public TenantAuthController(
            ITenantAuthenticationService authService,
            ITenantWorkContext workContext,
            ISubscriptionService subscriptionService
            )
        {
            _authService = authService;
            _workContext = workContext;
            _subscriptionService = subscriptionService;
        }

        [AllowAnonymous]
        [Route("login")]
        [HttpPost]
        public async Task<IActionResult> Login([FromBody] TenantLoginRequest dto)
        {
            var tenantId = Request.Headers["X-Tenant-ID"].FirstOrDefault();
            var response = await _authService.Login(tenantId, dto);
            return Result(response);
        }

        [Route("logout")]
        [HttpPost]
        public async Task<IActionResult> Logout()
        {
            var response = await _authService.Logout(_workContext.GetCurrentJti());
            return Result(response);
        }

        [Route("check-admin")]
        [HttpGet]
        public async Task<IActionResult> CheckAdmin()
        {
            var userId = _workContext.GetCurrentUserId();
            var response = await _authService.IsAdmin(userId);
            return Result(response);
        }

        [AuthorizePolicy(SystemPolicy.RefreshToken)]
        [Route("refresh-token")]
        [HttpPost]
        public async Task<IActionResult> RefreshToken()
        {
            var response = await _authService.RefreshToken(_workContext.GetCurrentTenantId(), _workContext.GetCurrentDeviceNo(), _workContext.GetCurrentUserId(), _workContext.GetCurrentJti());
            return Result(response);
        }

        [AllowAnonymous]
        [Route("pre-register")]
        [HttpPost]
        public async Task<IActionResult> PreRegister([FromBody] TenantRegisterRequest dto)
        {
            var response = await _authService.PreRegister(dto);
            return Result(response);
        }

        [AllowAnonymous]
        [Route("complete-register")]
        [HttpPost]
        public async Task<IActionResult> CompleteRegister([FromQuery] string tenantId, [FromQuery] string token)
        {
            var response = await _authService.CompleteRegister(tenantId, token);
            return Result(response);
        }

        [AllowAnonymous]
        [Route("check-register-status")]
        [HttpPost]
        public async Task<IActionResult> CheckRegisterStatus([FromQuery] string tenantId, [FromQuery] string token, [FromBody] DeviceRegisterRequest device)
        {
            var response = await _authService.CheckRegisterStatusAsync(tenantId, token, device);
            return Result(response);
        }

        [AllowAnonymous]
        [Route("request-verification-email")]
        [HttpGet]
        public async Task<IActionResult> RequestVerificationEmail([FromQuery] string email)
        {
            var response = await _authService.RequestVerificationEmailAsync(email);
            return Result(response);
        }

        [AllowAnonymous]
        [Route("verify-verification-email")]
        [HttpGet]
        public async Task<IActionResult> VerifyVerificationEmail([FromQuery] string email, [FromQuery] string token)
        {
            var response = await _authService.VerifyVerificationEmailAsync(email, token);
            return Result(response);
        }

        [AllowAnonymous]
        [Route("check-account")]
        [HttpGet]
        public async Task<IActionResult> CheckAccount([FromQuery] string tenantId, string email)
        {
            var response = await _authService.CheckTenantIdAndEmailAsync(tenantId, email);
            return Result(response);
        }
    }
}
