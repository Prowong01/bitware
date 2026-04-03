using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Authentication.Dtos
{
    public class TenantLoginRequest
    {
        public string Email { get; set; }
        public string Password { get; set; }
        public DeviceRegisterRequest Device { get; set; }
    }
}
