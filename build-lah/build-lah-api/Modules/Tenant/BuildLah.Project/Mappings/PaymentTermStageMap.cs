using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class PaymentTermStageMap : IEntityTypeConfiguration<Domains.PaymentTermStage>
    {
        public void Configure(EntityTypeBuilder<Domains.PaymentTermStage> builder)
        {
            builder
                .ToTable(nameof(Domains.PaymentTermStage))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.PaymentTermId)
                .IsRequired();

            builder
                .Property(e => e.StageNumber)
                .IsRequired();

            builder
                .Property(e => e.Milestone)
                .HasMaxLength(500)
                .IsRequired();

            builder
                .Property(e => e.Percentage)
                .HasPrecision(5, 2)
                .IsRequired();

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            builder
                .Property(e => e.IsDeleted)
                .HasDefaultValue(false);

            // Foreign key relationship
            builder
                .HasOne(e => e.PaymentTerm)
                .WithMany(p => p.Stages)
                .HasForeignKey(e => e.PaymentTermId)
                .OnDelete(DeleteBehavior.Cascade);

            // Indexes
            builder.HasIndex(e => e.PaymentTermId);
            builder.HasIndex(e => e.StageNumber);
            builder.HasIndex(e => e.IsDeleted);
            builder.HasIndex(e => e.CreatedAt);

            // Composite index for performance
            builder.HasIndex(e => new { e.PaymentTermId, e.StageNumber });

            // Soft delete filter
            builder.HasQueryFilter(e => !e.IsDeleted);
        }
    }
}
