using BuildLah.BaseDevice.Models;
using BuildLah.BaseDevice.Models;
using BuildLah.Data.Core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.BaseDevice.Domains
{
    public class BaseDevice : TenantEntityBase, IUpdateEntity
    {
        public Guid UserId { get; set; } // Type based on the identityUser
        public string DeviceNo { get; set; }
        public DeviceType DeviceType { get; set; }
        public string? RegistrationId { get; set; }
        public string? AccessTokenJti { get; set; }
        public DateTime? AccessTokenExpiredAt { get; set; }
        public string? RefreshTokenJti { get; set; } // unique identifier for the JWT
        public string GuiVersion { get; set; }
        public DateTime LastActivityAt { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
        public bool IsIosSandBox { get; set; }
        //public string AwsDeviceEndpoint { get; set; }
        //public string AwsAppTopicEndpoint { get; set; }
        //public string AwsDeviceTopicEndpoint { get; set; }
    }
}
