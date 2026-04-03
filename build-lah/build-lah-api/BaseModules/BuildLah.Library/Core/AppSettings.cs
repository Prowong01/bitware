using BuildLah.Library.Constants;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;

namespace BuildLah.Library.Core
{
    public class AppSettings
    {
        private static IConfigurationRoot _configuration;

        public string StorageBlobPublicContainerUrl { get; set; }
        public string StorgaeBlobPaymentContainerName { get; set; }
        public string StorageBlobReportContainerName { get; set; }
        public string StorageBlobProfilePictureContainerName { get; set; }
        public string StorageBlobDocumentContainerName { get; set; }
        public string WebClientBaseUrl { get; set; }
        public string WebClientAdminBaseUrl { get; set; }
        public string ApiBaseUrl { get; set; }
        public string VipInfoEmail { get; set; }
        public string VipSupportEmail { get; set; }
        public TimeZoneInfo TimeZoneInfo => TimeZoneInfo.FindSystemTimeZoneById(GetOsPlatformTimeZoneId());
        public int ResendActionTimeout { get; set; }
        public string TwitterConsumerKey { get; set; }
        public string TwitterConsumerSecret { get; set; }
        public double SST { get; set; }
        public double AdminResetTokenDuration { get; set; }
        public double CustomerResetTokenDuration { get; set; }
        public string ConvertDocumentRequestUrl { get; set; }
        public string ConvertDocumentApiKey { get; set; }
        public string FacebookUrl { get; set; }
        public string InstagramUrl { get; set; }
        public string LinkedInUrl { get; set; }

        private static IConfigurationRoot GetAppSettings()
        {
            var configuration = new ConfigurationBuilder()
                 .SetBasePath(Directory.GetCurrentDirectory())
                 .AddJsonFile("appsettings.json")
                 .AddJsonFile($"appsettings.{Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT")}.json", optional: true, reloadOnChange: true)
                 .Build();

            return configuration;
        }

        private static IConfigurationRoot GetConfiguration()
        {
            if (_configuration == null)
            {
                // Using static get app will not reload value
                _configuration = GetAppSettings();
            }

            return _configuration;
        }
        private static string GetOsPlatformTimeZoneId()
        {
            var tz = RuntimeInformation.IsOSPlatform(OSPlatform.Windows)
                ? AppSettingConstants.TimeZoneIdWindows
                : AppSettingConstants.TimeZoneIdUnix;

            return GetConfiguration().GetSection(tz).Value;
        }

        public static string GetDBConnection()
        {
            return GetConfiguration().GetConnectionString(ConnectionConstants.DbConnectionString);
        }

        public static string GetTenantDBConnection()
        {
            return GetConfiguration().GetConnectionString(ConnectionConstants.TenantDbConnectionString);
        }

        public static TimeZoneInfo GetServerTimeZone()
        {
            return TimeZoneInfo.FindSystemTimeZoneById(GetOsPlatformTimeZoneId());
        }
    }
}
