using BuildLah.Jwt.Models;
using Microsoft.AspNetCore.Authorization;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Jwt.Services
{
    public class UserPolicyAuthorizationHandler : AuthorizationHandler<UserPolicy>
    {
        protected override Task HandleRequirementAsync(AuthorizationHandlerContext context, UserPolicy requirement)
        {
            throw new NotImplementedException();
        }
    }
}
