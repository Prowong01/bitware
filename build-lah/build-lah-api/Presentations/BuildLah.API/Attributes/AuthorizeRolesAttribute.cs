using BuildLah.Library.Extensions;
using BuildLah.Tenant.Models;
using Microsoft.AspNetCore.Authorization;
using System.Linq;

namespace BuildLah.Api.Attributes
{
    public class AuthorizeRolesAttribute : AuthorizeAttribute
    {
        /// <summary>
        /// 
        /// </summary>
        /// <param name="roles">Default to all roles</param>
        public AuthorizeRolesAttribute(params RoleSystemName[] roles) : base()
        {
            Roles = roles.IsBlank()
                ? string.Join(",", EnumExtension.ToList<RoleSystemName>().Select(x => x.GetDisplayName()))
                : string.Join(",", roles.Select(x => x.GetDisplayName()));
        }
    }
}
