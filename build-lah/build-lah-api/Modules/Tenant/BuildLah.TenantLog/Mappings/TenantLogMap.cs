using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.TenantLog.Mappings
{
    public class TenantLogMap : IEntityTypeConfiguration<Domains.TenantLog>
    {
        public void Configure(EntityTypeBuilder<Domains.TenantLog> builder)
        {
            builder
                .ToTable(nameof(Domains.TenantLog))
                .HasKey(x => x.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder.Property(x => x.TenantModuleType)
                .IsRequired();

            builder.Property(x => x.TenantSubModule)
                .IsRequired(false);

            builder.Property(x => x.ModuleId)
                .IsRequired()
                .HasMaxLength(100);

            builder.Property(x => x.Description)
                .IsRequired()
                .IsUnicode()
                .HasMaxLength(512);

            builder.Property(x => x.CreatedBy)
                .IsRequired();

            builder.Property(x => x.TenantAction)
                .IsRequired();

            builder.Property(x => x.CreatedAt)
                .IsRequired();
        }
    }
}
