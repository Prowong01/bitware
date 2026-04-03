using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class ClientPaymentMap : IEntityTypeConfiguration<Domains.ClientPayment>
    {
        public void Configure(EntityTypeBuilder<Domains.ClientPayment> builder)
        {
            builder
                .ToTable(nameof(Domains.ClientPayment))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.ClientInvoiceId)
                .IsRequired();

            builder
                .Property(e => e.PaymentNumber)
                .HasMaxLength(50)
                .IsRequired();

            builder
                .Property(e => e.ContactName)
                .HasMaxLength(200);

            builder
                .Property(e => e.PaymentDate)
                .IsRequired();

            builder
                .Property(e => e.AmountReceived)
                .HasPrecision(18, 2)
                .IsRequired();

            builder
                .Property(e => e.PaymentMethod)
                .IsRequired();

            builder
                .Property(e => e.TransactionNumber)
                .HasMaxLength(100);

            builder
                .Property(e => e.Remarks)
                .HasMaxLength(2000);

            builder
                .Property(e => e.ReceiptAttachmentId);

            builder
                .Property(e => e.DepositTo);

            builder
                .Property(e => e.VoidReason)
                .HasMaxLength(500);

            builder
                .Property(e => e.TaxDeducted)
                .HasDefaultValue(false);

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            builder
                .Property(e => e.IsDeleted)
                .HasDefaultValue(false);

            // Foreign key relationships
            builder
                .HasOne(e => e.ClientInvoice)
                .WithMany(i => i.Payments)
                .HasForeignKey(e => e.ClientInvoiceId)
                .OnDelete(DeleteBehavior.Cascade);

            builder
                .HasOne(e => e.ReceiptAttachment)
                .WithMany()
                .HasForeignKey(e => e.ReceiptAttachmentId)
                .OnDelete(DeleteBehavior.SetNull);

            builder
                .HasOne(e => e.CompanyBankDetails)
                .WithMany()
                .HasForeignKey(e => e.DepositTo)
                .OnDelete(DeleteBehavior.SetNull);

            // Indexes
            builder.HasIndex(e => e.ClientInvoiceId);
            builder.HasIndex(e => e.PaymentNumber).IsUnique();
            builder.HasIndex(e => e.PaymentDate);
            builder.HasIndex(e => e.PaymentMethod);
            builder.HasIndex(e => e.IsDeleted);
            builder.HasIndex(e => e.CreatedAt);

            // Composite index for performance
            builder.HasIndex(e => new { e.ClientInvoiceId, e.PaymentDate });

            // Soft delete filter
            builder.HasQueryFilter(e => !e.IsDeleted);
        }
    }
}
