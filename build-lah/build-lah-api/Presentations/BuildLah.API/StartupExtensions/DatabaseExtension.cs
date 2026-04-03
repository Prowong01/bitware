using BuildLah.AzureDatabaseService.Services;
using BuildLah.Data.Core;
using BuildLah.EfCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using System;

namespace BuildLah.API.StartupExtensions
{
    public static class DatabaseExtension
    {
        private const string MigrationAssemblyName = "BuildLah.Data.EfCore.SqlServer";
        private const string ConnectionStringName = "DBConnection";

        public static IServiceCollection AddSqlServer(this IServiceCollection services, IConfiguration configuration)
        {
            services.AddDbContextPool<MasterDbContext>(opt =>
            {
                opt.UseSqlServer(configuration.GetConnectionString(ConnectionStringName),
                    m => {
                        m.MigrationsAssembly(MigrationAssemblyName);
                        m.EnableRetryOnFailure(
                            maxRetryCount: 5,
                            maxRetryDelay: TimeSpan.FromSeconds(30),
                            errorNumbersToAdd: null);
                        m.CommandTimeout(60);
                    });
            });

            services.AddScoped<IMasterUnitOfWork>(o => new MasterUnitOfWork(configuration.GetConnectionString(ConnectionStringName)));

            return services;
        }

        public static IServiceCollection AddTenantSqlServer(this IServiceCollection services, IConfiguration configuration)
        {
            services.AddDbContext<TenantDbContext>((serviceProvider, options) =>
            {
                var httpContextAccessor = serviceProvider.GetRequiredService<IHttpContextAccessor>();
                var httpContext = httpContextAccessor.HttpContext;

                var connectionString = httpContext?.Items["TenantConnectionString"]?.ToString();
                if (!string.IsNullOrEmpty(connectionString))
                {
                    options.UseSqlServer(connectionString,
                    m => {
                        m.MigrationsAssembly(MigrationAssemblyName);
                        m.EnableRetryOnFailure(
                            maxRetryCount: 5,
                            maxRetryDelay: TimeSpan.FromSeconds(30),
                            errorNumbersToAdd: null);
                        m.CommandTimeout(60);
                    });
                }
            });

            services.AddScoped<ITenantUnitOfWork>(serviceProvider => {
                var httpContextAccessor = serviceProvider.GetRequiredService<IHttpContextAccessor>();
                var connectionString = httpContextAccessor.HttpContext?.Items["TenantConnectionString"]?.ToString();

                if (string.IsNullOrEmpty(connectionString))
                {
                    return new NoTenantUnitOfWork();
                }

                return new TenantUnitOfWork(connectionString);
            });

            return services;
        }

        public static IServiceCollection AddAzureDatabaseService(this IServiceCollection services)
        {
            services.AddSingleton<IAzureDatabaseService, AzureDatabaseService.Services.AzureDatabaseService>();

            return services;
        }
    }
}
