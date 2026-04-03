using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using System.Net;
using Microsoft.Extensions.DependencyInjection;

namespace BuildLah.Api.Attributes
{
    public class AuthorizeIpAddressAttribute : ActionFilterAttribute
    {
        private readonly string _ipAddresses;

        public AuthorizeIpAddressAttribute(string ipAddresses)
        {
            _ipAddresses = ipAddresses;
        }

        public override void OnActionExecuting(ActionExecutingContext context)
        {
            var svc = context.HttpContext.RequestServices;
            var errorMessage = svc.GetService<IErrorMessages>();
            var remoteIp = context.HttpContext.Connection.RemoteIpAddress;
            var addresses = _ipAddresses.Split(';');
            var isIpWhitelisted = false;

            if (remoteIp != null)
            {
                if (remoteIp.IsIPv4MappedToIPv6)
                {
                    remoteIp = remoteIp.MapToIPv4();
                }

                foreach (var address in addresses)
                {
                    var whitelistIp = IPAddress.Parse(address.Trim());

                    if (whitelistIp.Equals(remoteIp))
                    {
                        isIpWhitelisted = true;
                        break;
                    }
                }
            }
            if (remoteIp == null || !isIpWhitelisted)
            {
                var errorMsg = errorMessage.Forbidden(ErrorCode.ERR_FORBIDDEN.ToString());
                context.Result = new ObjectResult(new { Error = errorMsg })
                {
                    StatusCode = errorMsg.StatusCode
                };

                return;
            }

            base.OnActionExecuting(context);
        }
    }
}
