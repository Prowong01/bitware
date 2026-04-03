using BuildLah.BaseDevice.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Authentication.Dtos
{
    public class DeviceRegisterRequest
    {
        public string DeviceNo { get; set; }
        public DeviceType DeviceType { get; set; }
        public string RegistrationId { get; set; }
        public string GuiVersion { get; set; }
    }
}
