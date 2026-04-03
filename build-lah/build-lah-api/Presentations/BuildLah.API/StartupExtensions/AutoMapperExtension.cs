using System.Runtime;
using AutoMapper;
using BuildLah.Library.Reflections;

namespace BuildLah.API.StartupExtensions
{
    public static class AutoMapperExtension
    {
        public static IServiceCollection AddAutoMapperExtension(this IServiceCollection services, AppDomainTypeFinder typeFinder)
        {
            var types = typeFinder.FindClassesOfType<Profile>();

            services
                .AddAutoMapper(cfg =>
                {
                    cfg.CreateMap<DateTimeOffset, DateTime>().ConvertUsing(OptionsBuilderConfigurationExtensions => OptionsBuilderConfigurationExtensions.UtcDateTime);
                }, types);

            return services;
        }
    }
}
