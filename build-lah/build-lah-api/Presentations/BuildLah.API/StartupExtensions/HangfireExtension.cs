using BuildLah.Library.Core;
using BuildLah.Subscription.Services;
using Hangfire;
using Microsoft.AspNetCore.Builder;


namespace BuildLah.API.StartupExtensions
{
    public static class HangfireExtension
    {
        public static void UseHangfire(
            this IApplicationBuilder app,
            AppSettings appSettings
            )
        {
            // Hangfire recurring jobs configuration
            var option = new RecurringJobOptions
            {
                TimeZone = TimeZoneInfo.Utc
            };

            // Hangfire dashboard configuration
            app.UseHangfireDashboard("/hangfire", new DashboardOptions
            {
                IsReadOnlyFunc = (context) => true,
            });

            // Hangfire recurring jobs
            RecurringJob.AddOrUpdate<ISubscriptionService>("ExpiredPreSubscription",
                (service) => service.DeletePreSubscriptionAsync(), Cron.Daily, option); // At 00:00AM everyday

            RecurringJob.AddOrUpdate<ISubscriptionService>("ExpiredSubscription",
                (service) => service.DeleteSubscriptionAsync(), Cron.Daily, option); // At 00:00AM everyday
        }
    }
}
