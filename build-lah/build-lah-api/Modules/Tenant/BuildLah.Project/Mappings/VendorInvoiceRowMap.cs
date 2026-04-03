using BuildLah.Project.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class VendorInvoiceRowMap : IEntityTypeConfiguration<VendorInvoiceRow>
    {
        public void Configure(EntityTypeBuilder<VendorInvoiceRow> builder)
        {
            builder.ToTable("VendorInvoiceRows");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.VendorInvoiceId)
                .IsRequired();

            builder.Property(x => x.RowNumber)
                .IsRequired();

            builder.Property(x => x.ItemName)
                .HasMaxLength(500);

            builder.Property(x => x.ItemDescription)
                .IsRequired()
                .HasMaxLength(500);

            builder.Property(x => x.Quantity)
                .IsRequired();

            builder.Property(x => x.Rate)
                .HasColumnType("decimal(18,2)")
                .IsRequired();

            builder.Property(x => x.TaxPercentage)
                .HasColumnType("decimal(5,2)")
                .IsRequired()
                .HasDefaultValue(0);

            builder.Property(x => x.TaxAmount)
                .HasColumnType("decimal(18,2)")
                .IsRequired()
                .HasDefaultValue(0);

            builder.Property(x => x.SubTotal)
                .HasColumnType("decimal(18,2)")
                .IsRequired();

            builder.Property(x => x.Amount)
                .HasColumnType("decimal(18,2)")
                .IsRequired();

            // Indexes
            builder.HasIndex(x => x.VendorInvoiceId);
            builder.HasIndex(x => new { x.VendorInvoiceId, x.RowNumber });

            // Relationships
            builder.HasOne(x => x.VendorInvoice)
                .WithMany(x => x.Rows)
                .HasForeignKey(x => x.VendorInvoiceId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
