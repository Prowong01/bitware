using BuildLah.Jwt.Models;
using BuildLah.Library.Extensions;
using Microsoft.AspNetCore.Authorization;

namespace BuildLah.Api.Attributes
{
    public class AuthorizePolicyAttribute : AuthorizeAttribute
    {
        public AuthorizePolicyAttribute(SystemPolicy policy) : base()
        {
            Policy = policy.GetDisplayName();
        }
    }
}
