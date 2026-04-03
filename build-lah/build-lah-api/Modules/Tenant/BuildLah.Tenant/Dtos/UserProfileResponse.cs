using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Tenant.Dtos
{
    public class UserProfileResponse
    {
        public Guid Id { get; set; }
        public string Email { get; set; }
        public string FullName { get; set; }
        public string PhoneNumber { get; set; }
        public string? IdentityNo { get; set; }
        public string CompanyName { get; set; }
        public string? ProfileAttachmentId { get; set; }
        public string? ProfileAttachmentUrl { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
