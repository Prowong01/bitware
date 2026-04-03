using BuildLah.ThirdParty.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.ThirdParty.Mappings
{
    public class CatalogueMap : IEntityTypeConfiguration<Catalogue>
    {
        public void Configure(EntityTypeBuilder<Catalogue> builder)
        {
            builder.ToTable(nameof(Catalogue)).HasKey(p => p.Id);
            builder.Property(e => e.Id).ValueGeneratedOnAdd();

            builder.HasOne(c => c.VendorSupplier)
                .WithMany()
                .HasForeignKey(c => c.VendorSupplierId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(c => c.Attachment)
                .WithMany()
                .HasForeignKey(c => c.AttachmentId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Property(c => c.Name)
                .IsRequired()
                .HasMaxLength(200);
        }
    }
}
