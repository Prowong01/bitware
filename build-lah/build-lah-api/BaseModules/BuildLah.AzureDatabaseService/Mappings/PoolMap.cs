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
    public class PoolMap : IEntityTypeConfiguration<Pool>
    {
        public void Configure(EntityTypeBuilder<Pool> builder)
        {
            builder
                .ToTable(nameof(Pool))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .HasIndex(e => e.PoolName)
                .IsUnique();

            builder
                .HasIndex(e => e.PoolResourceId)
                .IsUnique();
        }
    }
}
