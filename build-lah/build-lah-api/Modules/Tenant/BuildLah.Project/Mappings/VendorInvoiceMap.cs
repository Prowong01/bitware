using BuildLah.Project.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class VendorInvoiceMap : IEntityTypeConfiguration<VendorInvoice>
    {
        public void Configure(EntityTypeBuilder<VendorInvoice> builder)
        {
            builder.ToTable("VendorInvoices");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.VendorInvoiceNumber)
                .IsRequired()
                .HasMaxLength(100);

            builder.Property(x => x.DateInvoiced)
                .IsRequired();

            builder.Property(x => x.SubTotal)
                .HasColumnType("decimal(18,2)")
                .IsRequired();

            builder.Property(x => x.DiscountPercentage)
                .HasColumnType("decimal(5,2)")
                .IsRequired()
                .HasDefaultValue(0);

            builder.Property(x => x.DiscountAmount)
                .HasColumnType("decimal(18,2)")
                .IsRequired()
                .HasDefaultValue(0);

            builder.Property(x => x.TotalTax)
                .HasColumnType("decimal(18,2)")
                .IsRequired();

            builder.Property(x => x.TotalAmount)
                .HasColumnType("decimal(18,2)")
                .IsRequired();

            builder.Property(x => x.PaidAmount)
                .HasColumnType("decimal(18,2)")
                .IsRequired()
                .HasDefaultValue(0);

            builder.Property(x => x.OutstandingAmount)
                .HasColumnType("decimal(18,2)")
                .IsRequired();

            builder.Property(x => x.Status)
                .IsRequired()
                .HasConversion<int>();

            builder.Property(x => x.Remarks)
                .HasMaxLength(2000);

            builder.Property(x => x.VoidReason)
                .HasMaxLength(500);

            builder.Property(x => x.IsDeleted)
                .IsRequired()
                .HasDefaultValue(false);

            // Indexes
            builder.HasIndex(x => x.VendorInvoiceNumber)
                .IsUnique()
                .HasFilter("[IsDeleted] = 0");

            builder.HasIndex(x => new { x.ProjectId, x.Status })
                .HasFilter("[IsDeleted] = 0");

            builder.HasIndex(x => new { x.VendorId, x.Status })
                .HasFilter("[IsDeleted] = 0");

            builder.HasIndex(x => x.CategoryId)
                .HasFilter("[IsDeleted] = 0");

            builder.HasIndex(x => x.DueDate)
                .HasFilter("[IsDeleted] = 0");

            builder.HasIndex(x => x.Status)
                .HasFilter("[IsDeleted] = 0");

            // Relationships
            builder.HasOne(x => x.Project)
                .WithMany()
                .HasForeignKey(x => x.ProjectId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(x => x.Category)
                .WithMany()
                .HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasMany(x => x.Payments)
                .WithOne(x => x.VendorInvoice)
                .HasForeignKey(x => x.VendorInvoiceId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasMany(x => x.Rows)
                .WithOne(x => x.VendorInvoice)
                .HasForeignKey(x => x.VendorInvoiceId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
