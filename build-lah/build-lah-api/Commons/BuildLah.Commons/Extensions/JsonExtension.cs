using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Commons.Extensions
{
    public static class JsonExtension
    {
        public static void UseDefaultJsonSerializeSetting()
        {
            JsonConvert.DefaultSettings = () => GetDefaultJsonSerializerSettings();
        }
        public static JsonSerializerSettings GetDefaultJsonSerializerSettings()
        {
            return SetDefaultJsonSerializerSettings(new JsonSerializerSettings());
        }

        public static JsonSerializerSettings SetDefaultJsonSerializerSettings(JsonSerializerSettings settings)
        {
            //Set the default json serialize settings to camel case
            settings.ContractResolver = new CamelCasePropertyNamesContractResolver();
            //Auto datetime format handling for responses
            //Datetime will be auto converted to utc format
            settings.DateTimeZoneHandling = DateTimeZoneHandling.Utc;
            settings.NullValueHandling = NullValueHandling.Include;

            return settings;
        }
    }
}
