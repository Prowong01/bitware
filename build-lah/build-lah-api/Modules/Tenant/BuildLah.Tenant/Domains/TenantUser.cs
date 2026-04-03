using BuildLah.BaseUser;
using BuildLah.BaseUser.Domains;
using BuildLah.Data.Core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Tenant.Domains
{
    public class TenantUser : BaseUser.Domains.BaseUser, ITenantDeleteEntity
    {
        public string? IdentityNo { get; set; }
        public Guid? ProfileAttachmentId { get; set; }
        public ICollection<TenantUserRole> UserRoles { get; set; }
        public virtual BuildLah.Attachment.Domains.Attachment ProfileAttachment { get; set; }
    }
}
