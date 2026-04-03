using Microsoft.AspNetCore.Authorization;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Jwt.Models
{
    public class UserPolicy : IAuthorizationRequirement
    {
    }

    public class CustomPolicy
    {
        public string Name { get; set; }
        public AuthorizationPolicy Policy { get; set; }
    }
}
