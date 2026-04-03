using BuildLah.Data.Core;
using Microsoft.AspNetCore.Identity;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.BaseUser.Domains
{
    public class BaseRole : IdentityRole<Guid>, IEntity, IUpdateEntity, ITenantDeleteEntity
    {
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }

        // Comment due to conflict with derived class. uncomment if only using base class 
        // public virtual ICollection<BaseUserRole<BaseUser, BaseRole>> BaseUserRoles { get; set; }
    }
}
