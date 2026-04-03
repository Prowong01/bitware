using BuildLah.BaseUser.Domains;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Tenant.Domains
{
    public class TenantRole : BaseRole
    {
        public ICollection<TenantUserRole> UserRoles { get; set; }
    }
}
