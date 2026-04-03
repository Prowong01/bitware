using Microsoft.AspNetCore.Localization;
using System.Globalization;

namespace BuildLah.API.StartupExtensions
{
    public static class LocalizationExtension
    {
        public static IServiceCollection AddMyLocalization(this IServiceCollection services)
        {
            services.AddLocalization(o => { o.ResourcesPath = "Resources"; });

            services.Configure<RequestLocalizationOptions>(options =>
            {
                var supportedCultures = new List<CultureInfo>
                {
                    new CultureInfo("en-MY")
                    //new CultureInfo("ms-MY"),
                    //new CultureInfo("zh-CN")
                };

                options.DefaultRequestCulture = new RequestCulture("en-MY");
                options.SupportedCultures = supportedCultures;
                options.SupportedUICultures = supportedCultures;
                options.RequestCultureProviders.Insert(0, new CustomRequestCultureProvider(context =>
                {
                    // Get from header
                    var userLangs = context.Request.Headers["Accept-Language"].ToString();
                    // Only take first language
                    var firstLang = userLangs.Split(',').FirstOrDefault();
                    var defaultLang = string.IsNullOrEmpty(firstLang) ? "en-MY" : firstLang;
                    return Task.FromResult(new ProviderCultureResult(defaultLang, defaultLang));
                }));
            });

            return services;
        }
    }
}
