using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Library.Constants
{
    public class ProjectDefaultSettings
    {
        public SingleDeviceLoginSettings IsSingleDeviceLogin { get; set; }
        public bool IsDbSeed { get; set; }
        public bool IsEnabledSendEmail { get; set; }
        public EmailInterceptSettings EmailInterceptSettings { get; set; }
        public LoginSettings LoginSettings { get; set; }
    }

    public class LoginSettings
    {
        public string PrivateKey { get; set; }
        public string PublicKey { get; set; }
        public bool IsEnabledPasswordEncryption { get; set; }
    }

    public class SingleDeviceLoginSettings
    {
        public bool IsEnabled { get; set; }
        public string CacheProvider { get; set; } // Do not refer cache project. Keep library as little dependency as possible
        public string UserLoginCacheTableName { get; set; }
    }

    public class EmailInterceptSettings
    {
        public bool IsEnabled { get; set; }
        public string EmailAddressReplacement { get; set; }
    }

}
