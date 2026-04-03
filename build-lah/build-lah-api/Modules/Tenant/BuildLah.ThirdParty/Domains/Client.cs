using BuildLah.Data.Core;
using BuildLah.ThirdParty.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.ThirdParty.Domains
{
    public class Client : TenantEntityBase, IUpdateEntity, ITenantDeleteEntity
    {
        public string Name { get; set; }
        public string? Ic { get; set; }
        public string CountryCode { get; set; }
        public string PhoneNumber { get; set; }
        public string Email { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}
