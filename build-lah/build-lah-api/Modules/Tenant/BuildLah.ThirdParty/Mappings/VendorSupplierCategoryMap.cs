using BuildLah.ThirdParty.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.ThirdParty.Mappings
{
    public class VendorSupplierCategoryMap : IEntityTypeConfiguration<VendorSupplierCategory>
    {
        public void Configure(EntityTypeBuilder<VendorSupplierCategory> builder)
        {
            builder.HasKey(e => e.Id);

            builder.HasOne(vsc => vsc.VendorSupplier)
                   .WithMany(v => v.VendorSupplierCategories)
                   .HasForeignKey("VendorSupplierId") 
                   .OnDelete(DeleteBehavior.Cascade);
            
            builder.HasOne(vsc => vsc.Category)
                   .WithMany()
                   .HasForeignKey("CategoryId")
                   .OnDelete(DeleteBehavior.Restrict);

            builder.HasIndex("VendorSupplierId", "CategoryId")
                   .IsUnique()
                   .HasDatabaseName("IX_VendorSupplierCategory_VendorSupplierId_CategoryId");
        }

    }
}