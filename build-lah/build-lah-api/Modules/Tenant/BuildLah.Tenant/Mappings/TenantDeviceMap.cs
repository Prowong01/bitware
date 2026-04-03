using BuildLah.Tenant.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Tenant.Mappings
{
    public class TenantDeviceMap : IEntityTypeConfiguration<TenantDevice>
    {
        public void Configure(EntityTypeBuilder<TenantDevice> builder)
        {
            builder
                .ToTable(nameof(TenantDevice))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();
        }
    }
}
