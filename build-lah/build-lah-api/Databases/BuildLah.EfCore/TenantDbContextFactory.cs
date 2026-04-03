using BuildLah.Library.Core;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.EfCore
{
    public class TenantDbContextFactory : IDesignTimeDbContextFactory<TenantDbContext>
    {
        // Comment When Generating Migration Files
        //private readonly IHttpContextAccessor _httpContextAccessor;
        //public TenantDbContextFactory(IHttpContextAccessor httpContextAccessor)
        //{
        //    _httpContextAccessor = httpContextAccessor;
        //}

        //public TenantDbContext CreateDbContext(string[] args)
        //{
        //    var connectionString = _httpContextAccessor.HttpContext?.Items["TenantConnectionString"]?.ToString();
        //    var optionsBuilder = new DbContextOptionsBuilder<TenantDbContext>();
        //    optionsBuilder.UseSqlServer(connectionString);

        //    return new TenantDbContext(optionsBuilder.Options);
        //}

        //Uncomment When Generating Migration Files
        public TenantDbContext CreateDbContext(string[] args)
        {
            var optionsBuilder = new DbContextOptionsBuilder<TenantDbContext>();
            optionsBuilder.UseSqlServer(AppSettings.GetTenantDBConnection());

            return new TenantDbContext(optionsBuilder.Options);
        }
    }
}
