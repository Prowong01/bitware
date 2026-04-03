using BuildLah.AzureDatabaseService.Domains;
using BuildLah.AzureDatabaseService.Models;
using BuildLah.Data.Core;
using BuildLah.EfCore;
using BuildLah.Library.Extensions;
using BuildLah.Tenant.Domains;
using BuildLah.Tenant.Dtos;
using BuildLah.Tenant.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.AzureDatabaseService.Services
{
    public class PoolService : IPoolService
    {
        private readonly IMasterUnitOfWork _masterUow;
        private readonly IAzureDatabaseService _azureDatabaseService;

        public PoolService(
            IMasterUnitOfWork masterUow,
            IAzureDatabaseService azureDatabaseService
            ) 
        { 
            _masterUow = masterUow;
            _azureDatabaseService = azureDatabaseService;
        }

        public async Task<Pool> CreatePoolAsync(PoolCategory category)
        {
            Pool newPool = null;
            try
            {
                var result = await _azureDatabaseService.CreateElasticPoolAsync(category);
                newPool = new Pool
                {
                    PoolName = result.PoolName,
                    PoolResourceId = result.ResourceIdentifier.ToString(),
                    PoolCategory = category,
                    DatabaseCount = 0,
                };

                await _masterUow.GetRepository<Pool>().InsertAsync(newPool);

                return newPool;
            }
            catch (Exception ex)
            {
                if (ex.Message != "Failed to create database pool")
                {
                    // If pool creation fails, clean up by deleting the pool if it was created
                    await _azureDatabaseService.DeleteElasticPoolAsync(newPool.PoolName);
                }

                throw new Exception(ex.Message);
            }
            
        }

        public async Task<PoolDatabase> CreateTenantDatabaseAsync(PoolCategory category, string databaseName, CreateTenantDatabaseModel model)
        {
            var existingDatabase = await _masterUow.GetRepository<PoolDatabase>().Table(true)
                .FirstOrDefaultAsync(e => e.DatabaseName == databaseName);

            if (existingDatabase != null)
            {
                return existingDatabase; // Database already exists, return it
            }

            PoolDatabase newDatabase = null;
            var availablePool = await GetAvailablePoolAsync(category, false);

            try
            {
                if (availablePool == null)
                {
                    availablePool = await CreatePoolAsync(category);
                }

                _masterUow.BeginTransaction();
                
                availablePool.DatabaseCount += category == PoolCategory.Freelancer ? 1 : 5; // Increment database count based on category

                var connectionString = await _azureDatabaseService.CreateDatabaseAsync(databaseName, availablePool.PoolName);

                newDatabase = new PoolDatabase
                {
                    DatabaseName = databaseName,
                    ConnectionString = connectionString,
                    Pool = availablePool,
                };

                await _masterUow.GetRepository<PoolDatabase>().InsertAsync(newDatabase);
                await _masterUow.GetRepository<Pool>().UpdateAsync(availablePool);

                await MigrateTenantDatabaseAsync(connectionString, model);

                _masterUow.CommitTransaction();

                return newDatabase;
            }
            catch (Exception ex)
            {
                _masterUow.RollbackTransaction();

                if (ex.Message != "Failed to create tenant database" && ex.Message != "Failed to create database pool")
                {
                    // If database creation fails, clean up by deleting the database if it was created
                    await _azureDatabaseService.DeleteDatabaseAsync(databaseName, availablePool.PoolName);
                }

                throw new Exception("Failed to create tenant database", ex);
            }
        }

        public async Task<bool> DeactivateTenantDatabaseAsync(string databaseName)
        {
            var database = await _masterUow.GetRepository<PoolDatabase>().Table(false)
                .Include(e => e.Pool)
                .FirstOrDefaultAsync(e => e.DatabaseName == databaseName);

            if (database == null)
            {
                throw new Exception("Database not found");
            }

            var pool = await _masterUow.GetRepository<Pool>().Table(false)
                .FirstOrDefaultAsync(e => e.Id == database.Pool.Id);

            var poolCategory = pool.PoolCategory;
            var deductCount = poolCategory == PoolCategory.Freelancer ? 1 : 5;

            try
            {
                await _azureDatabaseService.DeleteDatabaseAsync(databaseName, database.Pool.PoolName);
                await _masterUow.GetRepository<PoolDatabase>().DeleteAsync(database);

                pool.DatabaseCount -= deductCount;

                await _masterUow.GetRepository<Pool>().UpdateAsync(pool);

                return true;
            }
            catch (Exception ex)
            {
                throw new Exception("Failed to deactivate tenant database", ex);
            }
        }

        public async Task<Pool> GetAvailablePoolAsync(PoolCategory category, bool isReadOnly = true)
        {
            var result = await _masterUow.GetRepository<Pool>().Table(isReadOnly)
                .Where(e => e.PoolCategory == category)
                .OrderBy(e => e.DatabaseCount)
                .FirstOrDefaultAsync();

            return result;
        }

        private async Task<bool> MigrateTenantDatabaseAsync(string connectionString, CreateTenantDatabaseModel model)
        {
            try
            {
                var optionsBuilder = new DbContextOptionsBuilder<TenantDbContext>();
                optionsBuilder.UseSqlServer(connectionString);

                using var context = new TenantDbContext(optionsBuilder.Options);
                await context.Database.MigrateAsync();

                await SeedTenantDataAsync(connectionString, model);

                return true;
            }
            catch (Exception ex)
            {
                throw new Exception("Failed to migrate tenant database", ex);
            }
        }

        private async Task<bool> SeedTenantDataAsync(string connectionString, CreateTenantDatabaseModel model)
        {
            var services = new ServiceCollection();

            services.AddLogging();

            services.AddDbContext<TenantDbContext>(options =>
                options.UseSqlServer(connectionString));

            services.AddIdentity<TenantUser, TenantRole>()
                .AddEntityFrameworkStores<TenantDbContext>()
                .AddDefaultTokenProviders();

            using (var serviceProvider = services.BuildServiceProvider())
            {
                var tenantUserManager = serviceProvider.GetRequiredService<UserManager<TenantUser>>();
                var tenantRoleManager = serviceProvider.GetRequiredService<RoleManager<TenantRole>>();

                // Seed Roles
                await SeedTenantRolesAsync(tenantRoleManager);
                await SeedTenantAdminAsync(tenantUserManager, model);

                return true;
            };
        }

        private static async Task<bool> SeedTenantRolesAsync(RoleManager<TenantRole> roleManager)
        {
            var roles = EnumExtension.ToList<RoleSystemName>().Select(x => x.GetDisplayName()).ToList();
            foreach (var roleName in roles)
            {
                if (!await roleManager.RoleExistsAsync(roleName))
                {
                    await roleManager.CreateAsync(new TenantRole
                    {
                        Name = roleName,
                        CreatedAt = DateTime.UtcNow,
                        ModifiedAt = DateTime.UtcNow
                    });
                }
            }

            return true;
        }

        private static async Task<bool> SeedTenantAdminAsync(UserManager<TenantUser> userManager, CreateTenantDatabaseModel model)
        {
            var user = new TenantUser
            {
                PasswordHash = model.PasswordHash,
                UserName = model.Email,
                FullName = model.FullName,
                Email = model.Email,
                PhoneNumber = model.PhoneNumber,
                IdentityNo = model.IdentityNo,
                IsActive = true,
                EmailConfirmed = true,
                PhoneNumberConfirmed = true,
                LastLoginAt = DateTime.UtcNow,
                CreatedAt = DateTime.UtcNow,
                ModifiedAt = DateTime.UtcNow
            };

            IdentityResult result = await userManager.CreateAsync(user);

            if (result.Succeeded)
            {
                await userManager.AddToRolesAsync(user, [RoleSystemName.Admin.ToString()]);
            }

            return true;
        }
    }
}
