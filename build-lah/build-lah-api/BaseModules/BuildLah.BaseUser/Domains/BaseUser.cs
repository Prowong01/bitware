using BuildLah.BaseUser.Models;
using BuildLah.Data.Core;
using Microsoft.AspNetCore.Identity;

namespace BuildLah.BaseUser.Domains
{
    public class BaseUser : IdentityUser<Guid>, IEntity, IUpdateEntity
    {
        public string FullName { get; set; }
        public string PhoneNumber { get; set; }
        public string Password { get; set; }
        public bool IsActive { get; set; }
        public DateTime? EmailConfirmedAt { get; set; }
        public DateTime? LastRequestEmailAt { get; set; }
        public DateTime? LastRequestResetPasswordAt { get; set; }
        public DateTime? LastLoginAt { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? ModifiedAt { get; set; }

        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
        public OAuthType? Provider { get; set; }

        // Comment due to conflict with derived class. uncomment if only using base class 
        // public virtual ICollection<BaseUserRole<BaseUser, BaseRole>> BaseUserRoles { get; set; }
    }
}
