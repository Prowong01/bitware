using BuildLah.AzureDatabaseService.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.AzureDatabaseService.Mappings
{
    public class PoolDatabaseMap : IEntityTypeConfiguration<PoolDatabase>
    {
        public void Configure(EntityTypeBuilder<PoolDatabase> builder)
        {
            builder
                .ToTable(nameof(PoolDatabase))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .HasIndex(e => e.DatabaseName)
                .IsUnique();
        }
    }
}
