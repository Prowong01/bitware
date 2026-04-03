using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Tenant.Dtos
{
    public class UpdateUserProfileRequest
    {
        public Guid? ProfileAttachmentId { get; set; }
        public string FullName { get; set; }
        public string? IdentityNo { get; set; }
        public string PhoneNumber { get; set; }
    }
}
