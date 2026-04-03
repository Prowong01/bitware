using BuildLah.Project.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class VendorPaymentMap : IEntityTypeConfiguration<VendorPayment>
    {
        public void Configure(EntityTypeBuilder<VendorPayment> builder)
        {
            builder.ToTable("VendorPayments");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.PaymentNumber)
                .IsRequired()
                .HasMaxLength(100);

            builder.Property(x => x.PaymentDate)
                .IsRequired();

            builder.Property(x => x.AmountPaid)
                .HasColumnType("decimal(18,2)")
                .IsRequired();

            builder.Property(x => x.PaymentMethod)
                .IsRequired()
                .HasConversion<int>();

            builder.Property(x => x.TransactionNumber)
                .HasMaxLength(200);

            builder.Property(x => x.Remarks)
                .HasMaxLength(2000);

            builder.Property(x => x.VoidReason)
                .HasMaxLength(500);

            builder.Property(x => x.ReceiptAttachmentId);

            builder.Property(x => x.IsDeleted)
                .IsRequired()
                .HasDefaultValue(false);

            // Indexes
            builder.HasIndex(x => x.PaymentNumber)
                .IsUnique()
                .HasFilter("[IsDeleted] = 0");

            builder.HasIndex(x => x.VendorInvoiceId)
                .HasFilter("[IsDeleted] = 0");

            builder.HasIndex(x => x.PaymentDate)
                .HasFilter("[IsDeleted] = 0");

            builder.HasIndex(x => x.ReceiptAttachmentId)
                .HasFilter("[IsDeleted] = 0");

            builder.HasIndex(x => new { x.VendorInvoiceId, x.PaymentDate })
                .HasFilter("[IsDeleted] = 0");

            // Relationships
            builder.HasOne(x => x.VendorInvoice)
                .WithMany(x => x.Payments)
                .HasForeignKey(x => x.VendorInvoiceId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(x => x.ReceiptAttachment)
                .WithMany()
                .HasForeignKey(x => x.ReceiptAttachmentId)
                .OnDelete(DeleteBehavior.SetNull);
        }
    }
}
