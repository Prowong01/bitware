using BuildLah.EmailServices.Models;
using BuildLah.EmailServices.Services;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using SendGrid.Extensions.DependencyInjection;
using System.Collections.Generic;
using System.Linq;

namespace BuildLah.API.StartupExtensions
{
    public static class EmailExtension
    {
        public static IServiceCollection AddSendGridApiEmailService(this IServiceCollection services, IConfiguration configuration)
        {
            // Example directly get base on array index
            //var config = Configuration.GetSection("SmtpSettings:1").Get<SmtpSettings>();
            var config = configuration.GetSection(nameof(SmtpSettings)).Get<List<SmtpSettings>>();

            // Specific the email provider going to use here. If use MandrillAPI then use MandrillApiEmailService. SMTP then EmailService
            var smtpSettings = config
                       .Where(x => x.EmailProvider.ToString() == EmailProvider.SendGridAPI.ToString())
                       .FirstOrDefault();

            services
                .AddSendGrid(options =>
                {
                    options.ApiKey = smtpSettings.Password;
                });

            services
               .AddSingleton<IEmailService, SendGridApiService>();

            return services;
        }
    }
}
