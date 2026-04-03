using BuildLah.Data.Core;
using Microsoft.AspNetCore.Identity;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.BaseUser.Domains
{
    public class BaseUserRole<T, U> : IdentityUserRole<Guid>, IUpdateEntity where T : BaseUser where U : BaseRole
    {
        public virtual T User { get; set; }
        public virtual U Role { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? ModifiedAt { get; set; }
    }
}
