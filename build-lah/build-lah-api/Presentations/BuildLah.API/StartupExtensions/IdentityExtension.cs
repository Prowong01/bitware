using BuildLah.EfCore;
using BuildLah.Tenant.Domains;
using BuildLah.User.Domains;
using Microsoft.AspNetCore.Identity;

namespace BuildLah.API.StartupExtensions
{
    public static class IdentityExtension
    {
        public static IServiceCollection AddTenantIdentity(this IServiceCollection services, IWebHostEnvironment env)
        {
            string format = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$%&'*-/=?^_`{|}~.@() ";
            // Do not allow email contain + symbol in live environment.
            if (env.IsProduction())
            {
                format = format.Replace("+", "");
            }
            //TODO Make it declarative for the options
            var builder = services
               .AddIdentityCore<TenantUser>(o =>
               {
                   // strong password setting 8 alphanumeric length with at least 1 upper case and 1 digit
                   o.Password.RequireDigit = true;
                   o.Password.RequireLowercase = true;
                   o.Password.RequireUppercase = true;
                   o.Password.RequireNonAlphanumeric = true;
                   o.Password.RequiredLength = 8;
                   // Default base is email verification
                   o.SignIn.RequireConfirmedEmail = true;
                   o.SignIn.RequireConfirmedPhoneNumber = false;
                   o.User.AllowedUserNameCharacters = format;
                   o.User.RequireUniqueEmail = true;
                   o.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
                   o.Lockout.MaxFailedAccessAttempts = 5;
                   o.Lockout.AllowedForNewUsers = true;
               });

            builder = new IdentityBuilder(builder.UserType, typeof(TenantRole), builder.Services);
            builder.AddRoles<TenantRole>();
            builder.AddEntityFrameworkStores<TenantDbContext>();
            builder.AddDefaultTokenProviders();
            builder.AddSignInManager();

            return services;
        }

        public static IServiceCollection AddMasterIdentity(this IServiceCollection services, IWebHostEnvironment env)
        {
            string format = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$%&'*+-/=?^_`{|}~.@() ";
            // Do not allow email contain + symbol in live environment.
            if (env.IsProduction())
            {
                format = format.Replace("+", "");
            }
            //TODO Make it declarative for the options
            var builder = services
               .AddIdentityCore<User.Domains.User>(o =>
               {
                   // strong password setting 8 alphanumeric length with at least 1 upper case and 1 digit
                   o.Password.RequireDigit = true;
                   o.Password.RequireLowercase = true;
                   o.Password.RequireUppercase = true;
                   o.Password.RequireNonAlphanumeric = true;
                   o.Password.RequiredLength = 8;
                   // Default base is email verification
                   o.SignIn.RequireConfirmedEmail = true;
                   o.SignIn.RequireConfirmedPhoneNumber = false;
                   o.User.AllowedUserNameCharacters = format;
                   o.User.RequireUniqueEmail = true;
                   o.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
                   o.Lockout.MaxFailedAccessAttempts = 5;
                   o.Lockout.AllowedForNewUsers = true;
               });

            builder = new IdentityBuilder(builder.UserType, builder.Services);
            builder.AddEntityFrameworkStores<MasterDbContext>();
            builder.AddDefaultTokenProviders();
            builder.AddSignInManager();

            return services;
        }
    }
}
