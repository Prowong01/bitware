using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.AzureTableStorage.Models
{
    public class UserLoginCacheRequestModel : BaseRequestModel
    {
        public Guid DeviceId { get; set; }
        public string ErrorMsgName { get; set; }
        public DateTimeOffset ExpiryTimestamp { get; set; }
    }
}
