using BuildLah.ThirdParty.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.ThirdParty.Mappings
{
    public class VendorFeedbackMap : IEntityTypeConfiguration<VendorFeedback>
    {
        public void Configure(EntityTypeBuilder<VendorFeedback> builder)
        {
            builder.ToTable(nameof(VendorFeedback)).HasKey(p => p.Id);
            builder.Property(e => e.Id).ValueGeneratedOnAdd();

            builder.HasOne(vf => vf.VendorSupplier)
                .WithMany()
                .HasForeignKey(vf => vf.VendorSupplierId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Property(vf => vf.Comment)
                .IsRequired()
                .HasMaxLength(1000);

            builder.HasIndex(vf => vf.VendorSupplierId);

            builder.HasOne(vf => vf.Author)
                .WithMany()
                .HasForeignKey(vf => vf.CreatedBy)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
