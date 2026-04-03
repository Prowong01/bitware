using BuildLah.AzureDatabaseService.Domains;
using BuildLah.Data.Core;
using BuildLah.EfCore;
using BuildLah.Library.Extensions;
using BuildLah.Product.Domains;
using BuildLah.Subscription.Domains;
using BuildLah.Tenant.Domains;
using BuildLah.Tenant.Models;
using BuildLah.User.Domains;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System.Web.Helpers;

namespace BuildLah.API.DbSeeds
{
    public static class DbSeed
    {
        public static async Task SeedMasterData(UserManager<User.Domains.User> userManager, IMasterUnitOfWork masterUow)
        {
            if (Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") != "Production")
            {
                await SeedProduct(masterUow);
                await SeedMasterUsers(userManager);
                //await SeedSubscription(masterUow);
            }
        }

        public static async Task SeedProduct(IMasterUnitOfWork masterUow)
        {
            var count = await masterUow.GetRepository<ProductCurrency>().Table(true).CountAsync();

            if (count == 0)
            {
                var currencyOne = new Currency
                {
                    Name = "Malaysian Ringgit",
                    Code = "MYR",
                    CountryCode = "MY"
                };

                var currencyTwo = new Currency
                {
                    Name = "Singapore Dollar",
                    Code = "SGD",
                    CountryCode = "SG"
                };

                var productOne = new Product.Domains.Product
                {
                    Name = "Freelancer Plan",
                    Description = "Freelance Plan",
                    PoolCategory = AzureDatabaseService.Models.PoolCategory.Freelancer
                };

                var productTwo = new Product.Domains.Product
                {
                    Name = "Pro Plan",
                    Description = "Pro Plan",
                    PoolCategory = AzureDatabaseService.Models.PoolCategory.Pro
                };

                var productCurrencyOne = new ProductCurrency
                {
                    Product = productOne,
                    Currency = currencyOne,
                    AdminPrice = 0,
                    UserPrice = 0
                };

                var productCurrencyTwo = new ProductCurrency
                {
                    Product = productOne,
                    Currency = currencyTwo,
                    AdminPrice = 0,
                    UserPrice = 0
                };

                var productCurrencyThree = new ProductCurrency
                {
                    Product = productTwo,
                    Currency = currencyOne,
                    AdminPrice = 0,
                    UserPrice = 0
                };

                var productCurrencyFour = new ProductCurrency
                {
                    Product = productTwo,
                    Currency = currencyTwo,
                    AdminPrice = 0,
                    UserPrice = 0
                };

                await masterUow.GetRepository<ProductCurrency>().InsertAsync(productCurrencyOne);
                await masterUow.GetRepository<ProductCurrency>().InsertAsync(productCurrencyTwo);
                await masterUow.GetRepository<ProductCurrency>().InsertAsync(productCurrencyThree);
                await masterUow.GetRepository<ProductCurrency>().InsertAsync(productCurrencyFour);
            }
        }

        //public static async Task SeedTenantData(IMasterUnitOfWork masterUow)
        //{
        //    var connectionString = await MigrateTenantDatabase(masterUow);

        //    var services = new ServiceCollection();

        //    services.AddLogging();

        //    services.AddDbContext<TenantDbContext>(options =>
        //        options.UseSqlServer(connectionString));

        //    services.AddIdentity<TenantUser, TenantRole>()
        //        .AddEntityFrameworkStores<TenantDbContext>()
        //        .AddDefaultTokenProviders();

        //    var serviceProvider = services.BuildServiceProvider();

        //    var tenantUserManager = serviceProvider.GetRequiredService<UserManager<TenantUser>>();
        //    var tenantRoleManager = serviceProvider.GetRequiredService<RoleManager<TenantRole>>();
        //    await SeedTenantRoles(tenantRoleManager);
        //    await SeedTenantUsers(tenantUserManager);
        //}

        private static async Task SeedMasterUsers(UserManager<User.Domains.User> userManager)
        {
            await SeedMasterUser(userManager, "Bitware Master Admin", "bitware-admin@gmail.com", "0123456789", "Password123!");
        }

        private static async Task SeedMasterUser(UserManager<User.Domains.User> userManager, string fullname, string email, string phone, string password)
        {
            if (await userManager.FindByEmailAsync(email) == null)
            {
                var user = new User.Domains.User
                {
                    FullName = fullname,
                    UserName = email,
                    Email = email,
                    PhoneNumber = phone,
                    Password = password,
                    IsActive = true,
                    EmailConfirmed = true,
                    PhoneNumberConfirmed = true,
                    LastLoginAt = DateTime.UtcNow,
                    CreatedAt = DateTime.UtcNow,
                    ModifiedAt = DateTime.UtcNow
                };

                IdentityResult result = await userManager.CreateAsync(user, password);
            }
        }

        private static async Task SeedSubscription(IMasterUnitOfWork masterUow)
        {
            var count = await masterUow.GetRepository<Subscription.Domains.Subscription>().Table(true).CountAsync();
            if (count == 0)
            {
                var pool = new Pool
                {
                    PoolResourceId = "",
                    PoolName = "",
                    PoolCategory = AzureDatabaseService.Models.PoolCategory.Pro,
                    DatabaseCount = 5,
                    CreatedAt = DateTime.UtcNow,
                };

                var poolDatabase = new PoolDatabase
                {
                    DatabaseName = "tenantOne",
                    ConnectionString = "Data Source=localhost;Initial Catalog=bl-tenant;MultipleActiveResultSets=True;User Id=template;Password=Testing123!;Integrated Security=True;MultipleActiveResultSets=True;TrustServerCertificate=True;",
                    Pool = pool,
                    CreatedAt = DateTime.UtcNow
                };
                
                var product = await masterUow.GetRepository<ProductCurrency>().Table(false).FirstOrDefaultAsync();

                var subscription = new Subscription.Domains.Subscription
                {
                    CompanyName = "Tenant 1",
                    TenantId = "tenantOne",
                    AdminName = "Tenant Admin",
                    Email = "tenant-admin@gmail.com",
                    AdminCount = 1,
                    UserCount = 0,
                    MonthlyAmount = 0,
                    IPay88Id = null,
                    PoolDatabase = poolDatabase,
                    Product = product
                };

                await masterUow.GetRepository<Subscription.Domains.Subscription>().InsertAsync(subscription);
            }
        }

        //private static async Task<string> MigrateTenantDatabase(IMasterUnitOfWork masterUow)
        //{
        //    var connectionString = (await masterUow.GetRepository<Subscription.Domains.Subscription>().Table(true).FirstOrDefaultAsync()).ConnectionString;
        //    var optionsBuilder = new DbContextOptionsBuilder<TenantDbContext>();
        //    optionsBuilder.UseSqlServer(connectionString);

        //    using var context = new TenantDbContext(optionsBuilder.Options);

        //    // Apply migrations
        //    context.Database.Migrate();

        //    return connectionString;
        //}

        //private static async Task SeedTenantUsers(UserManager<TenantUser> userManager)
        //{
        //    await SeedTenantUser(userManager, "Bitware Tenant Admin", "tenant-admin@gmail.com", "0123456789", "000000-00-0000", "Password123!", RoleSystemName.Admin.ToString());
        //    await SeedTenantUser(userManager, "Bitware Tenant User", "tenant-user@gmail.com", "0123456789", "111111-11-1111", "Password123!", RoleSystemName.User.ToString());
        //}

        //private static async Task SeedTenantUser(UserManager<TenantUser> userManager, string fullname, string email, string phone, string ic, string password, params string[] roles)
        //{
        //    if (await userManager.FindByEmailAsync(email) == null)
        //    {
        //        var user = new TenantUser
        //        {
        //            Password = password,
        //            UserName = email,
        //            FullName = fullname,
        //            Email = email,
        //            PhoneNumber = phone,
        //            IdentityNo = ic,
        //            IsActive = true,
        //            EmailConfirmed = true,
        //            PhoneNumberConfirmed = true,
        //            LastLoginAt = DateTime.UtcNow,
        //            CreatedAt = DateTime.UtcNow,
        //            ModifiedAt = DateTime.UtcNow
        //        };

        //        IdentityResult result = await userManager.CreateAsync(user, password);

        //        if (result.Succeeded)
        //        {
        //            await userManager.AddToRolesAsync(user, roles);
        //        }
        //    }
        //}

        //private static async Task SeedTenantRoles(RoleManager<TenantRole> roleManager)
        //{
        //    var roles = EnumExtension.ToList<RoleSystemName>().Select(x => x.GetDisplayName()).ToList();
        //    foreach (var roleName in roles)
        //    {
        //        if (!await roleManager.RoleExistsAsync(roleName))
        //        {
        //            await roleManager.CreateAsync(new TenantRole
        //            {
        //                Name = roleName,
        //                CreatedAt = DateTime.UtcNow,
        //                ModifiedAt = DateTime.UtcNow
        //            });
        //        }
        //    }
        //}
    }
}
