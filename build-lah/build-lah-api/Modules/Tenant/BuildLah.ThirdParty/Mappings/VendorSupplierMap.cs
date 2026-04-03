using BuildLah.ThirdParty.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.ThirdParty.Mappings
{
    public class VendorSupplierMap : IEntityTypeConfiguration<VendorSupplier>
    {
        public void Configure(EntityTypeBuilder<VendorSupplier> builder)
        {
            builder
                .ToTable(nameof(VendorSupplier))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder.HasMany(v => v.VendorSupplierCategories)
               .WithOne(vsc => vsc.VendorSupplier)
               .HasForeignKey("VendorSupplierId")
               .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
