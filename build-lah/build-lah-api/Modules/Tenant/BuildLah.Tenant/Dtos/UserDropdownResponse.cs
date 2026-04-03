using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Tenant.Dtos
{
    public class UserDropdownResponse
    {
        public Guid Id { get; set; }
        public string FullName { get; set; }
        public bool IsAdmin { get; set; }
    }
}
