using BuildLah.Jwt.Models;
using BuildLah.Library.Extensions;
using Microsoft.AspNetCore.Authorization;

namespace BuildLah.Api.Attributes
{
    public class AuthorizeSchemeAttribute : AuthorizeAttribute
    {
        public AuthorizeSchemeAttribute(AuthenticationSchemes scheme) : base()
        {
            AuthenticationSchemes = scheme.GetDisplayName();
        }
    }
}
