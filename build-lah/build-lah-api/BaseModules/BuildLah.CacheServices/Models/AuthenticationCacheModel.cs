using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.CacheServices.Models
{
    public class AuthenticationCacheModel
    {
        // TODO : Change according to project cache
        public Guid DeviceId { get; set; }
        public string ErrorMsgName { get; set; }
    }
}
