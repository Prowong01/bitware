using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class ProjectVarianceMap : IEntityTypeConfiguration<Domains.ProjectVariance>
    {
        public void Configure(EntityTypeBuilder<Domains.ProjectVariance> builder)
        {
            builder
                .ToTable(nameof(Domains.ProjectVariance))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.ProjectId)
                .IsRequired();

            builder
                .Property(e => e.VarianceNumber)
                .IsRequired();

            builder
                .Property(e => e.VarianceCode)
                .HasMaxLength(50)
                .IsRequired();

            builder
                .Property(e => e.Remarks)
                .HasMaxLength(1000);

            builder
                .Property(e => e.DiscountPercentage)
                .HasColumnType("decimal(5,2)");

            builder
                .Property(e => e.DiscountAmount)
                .HasColumnType("decimal(18,2)");

            builder
                .Property(e => e.CreatedBy)
                .IsRequired();

            builder
                .Property(e => e.TotalAmount)
                .HasColumnType("decimal(18,2)")
                .IsRequired();

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            builder
                .Property(e => e.SubmittedDate);

            builder
                .Property(e => e.ApprovedDate);

            builder
                .Property(e => e.RejectedDate);

            builder
                .Property(e => e.RejectionReason)
                .HasMaxLength(1000);

            builder
                .Property(e => e.VoidedBy)
                .IsRequired(false);

            builder
                .Property(e => e.VoidedDate)
                .IsRequired(false);

            builder
                .Property(e => e.VoidReason)
                .HasMaxLength(2000)
                .IsRequired(false);

            // Indexes
            builder.HasIndex(e => e.ProjectId);
            builder.HasIndex(e => e.VarianceCode).IsUnique();
            builder.HasIndex(e => e.CreatedAt);

            builder
                .Property(e => e.ShowDiscountColumn)
                .HasDefaultValue(true);

            builder
                .Property(e => e.ShowTaxColumn)
                .HasDefaultValue(true);

            builder
                .HasMany(e => e.Rows)
                .WithOne(e => e.ProjectVariance)
                .HasForeignKey(e => e.ProjectVarianceId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}