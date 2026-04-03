using BuildLah.StorageServices.Services;

namespace BuildLah.API.StartupExtensions
{
    public static class StorageExtension
    {
        public static IServiceCollection AddAzureStorageService(this IServiceCollection services)
        {
            services.AddSingleton<IStorageService, AzureStorageService>();
            return services;
        }
    }
}
