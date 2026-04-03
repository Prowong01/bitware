using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class ClientInvoiceMap : IEntityTypeConfiguration<Domains.ClientInvoice>
    {
        public void Configure(EntityTypeBuilder<Domains.ClientInvoice> builder)
        {
            builder
                .ToTable(nameof(Domains.ClientInvoice))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.ProjectId)
                .IsRequired();

            builder
                .Property(e => e.ProjectPaymentTermStageId)
                .IsRequired();

            builder
                .Property(e => e.InvoiceNumber)
                .HasMaxLength(50)
                .IsRequired();

            builder
                .Property(e => e.Status)
                .IsRequired();

            builder
                .Property(e => e.AmountInvoiced)
                .HasPrecision(18, 2)
                .IsRequired();

            builder
                .Property(e => e.AmountReceived)
                .HasPrecision(18, 2)
                .HasDefaultValue(0);

            builder
                .Property(e => e.OutstandingAmount)
                .HasPrecision(18, 2)
                .IsRequired();

            builder
                .Property(e => e.Remarks)
                .HasMaxLength(2000);

            builder
                .Property(e => e.VoidReason)
                .HasMaxLength(2000)
                .IsRequired(false);

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            builder
                .Property(e => e.IsDeleted)
                .HasDefaultValue(false);

            // Foreign key relationships
            builder
                .HasOne(e => e.Project)
                .WithMany()
                .HasForeignKey(e => e.ProjectId)
                .OnDelete(DeleteBehavior.Restrict);

            builder
                .HasOne(e => e.ProjectPaymentTermStage)
                .WithMany()
                .HasForeignKey(e => e.ProjectPaymentTermStageId)
                .OnDelete(DeleteBehavior.Restrict);

            // Indexes
            builder.HasIndex(e => e.ProjectId);
            builder.HasIndex(e => e.ProjectPaymentTermStageId);
            builder.HasIndex(e => e.InvoiceNumber).IsUnique();
            builder.HasIndex(e => e.Status);
            builder.HasIndex(e => e.IssuedDate);
            builder.HasIndex(e => e.DueDate);
            builder.HasIndex(e => e.IsDeleted);
            builder.HasIndex(e => e.CreatedAt);

            // Composite indexes for performance
            builder.HasIndex(e => new { e.ProjectId, e.Status });
            builder.HasIndex(e => new { e.Status, e.DueDate });

            // Soft delete filter
            builder.HasQueryFilter(e => !e.IsDeleted);
        }
    }
}
