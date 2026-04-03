using BuildLah.Library.Core;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.EfCore
{
    public class MasterDbContextFactory : IDesignTimeDbContextFactory<MasterDbContext>
    {
        /// <summary>
        /// An independent context to execute the design of databases, It is use during migration
        /// </summary>
        public MasterDbContext CreateDbContext(string[] args)
        {
            var optionsBuilder = new DbContextOptionsBuilder<MasterDbContext>();
            optionsBuilder.UseSqlServer(AppSettings.GetDBConnection());
            return new MasterDbContext(optionsBuilder.Options);
        }
    }
}
