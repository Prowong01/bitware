using BuildLah.BaseUser.Domains;
using Microsoft.AspNetCore.Identity;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Tenant.Domains
{
    public class TenantUserRole : BaseUserRole<TenantUser, TenantRole>
    {
        public override TenantUser User { get; set; }
        public override TenantRole Role { get; set; }
    }
}
