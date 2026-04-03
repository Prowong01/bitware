using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.MasterLog.Mappings
{
    public class MasterLogMap : IEntityTypeConfiguration<Domains.MasterLog>
    {
        public void Configure(EntityTypeBuilder<Domains.MasterLog> builder)
        {
            builder
                .ToTable(nameof(Domains.MasterLog))
                .HasKey(x => x.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder.Property(x => x.MasterModuleType)
                .IsRequired();

            builder.Property(x => x.MasterSubModuleType)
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

            builder.Property(x => x.MasterAction)
                .IsRequired();

            builder.Property(x => x.CreatedAt)
                .IsRequired();
        }
    }
}
