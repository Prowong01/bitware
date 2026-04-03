using BuildLah.AzureTableStorage.Repositories;
using BuildLah.AzureTableStorage.Services;
using BuildLah.CacheServices.Services;

namespace BuildLah.API.StartupExtensions
{
    public static class CacheExtension
    {
        public static IServiceCollection AddCacheServices(this IServiceCollection services)
        {
            // Redis Cache
            services
                .AddSingleton<RedisCacheService>();

            //// Implement forwarding using factory method. We need one single instance of Cache Service for multiple interface
            services
                .AddSingleton<IRedisCacheService>(x => x.GetRequiredService<RedisCacheService>());

            // Table Storage Cache
            services
                .AddSingleton<IAzureTableRepository, AzureTableRepository>()
                .AddSingleton<ICommonCacheService, CommonCacheService>()
                .AddSingleton<IUserLoginCacheService, UserLoginCacheService>()
                .AddSingleton<ICacheService, AzureTableStorageCacheService>();

            return services;
        }
    }
}
