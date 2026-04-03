using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Library.Constants
{
    public static class AppSettingConstants
    {
        public static readonly string KeyStorageContainerName = "AppSettings:KeyStorageContainerName";
        public static readonly string KeyStorageBlobName = "AppSettings:KeyStorageBlobName";
        public static readonly string KeyIdentfier = "AppSettings:KeyIdentfier";
        public static readonly string KeyVaultClientId = "AppSettings:KeyVaultClientId";
        public static readonly string KeyVaultClientSecret = "AppSettings:KeyVaultClientSecret";
        public static readonly string CorsOrigin = "AppSettings:CorsOrigin";
        public static readonly string TimeZoneIdWindows = "AppSettings:TimeZoneIdWindows";
        public static readonly string TimeZoneIdUnix = "AppSettings:TimeZoneIdUnix";
        public static readonly string CommonCacheTableName = "AppSettings:CommonCacheTableName";
    }
}
