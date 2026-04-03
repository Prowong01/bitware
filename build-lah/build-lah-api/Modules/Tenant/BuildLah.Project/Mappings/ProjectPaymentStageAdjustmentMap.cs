using BuildLah.Project.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class ProjectPaymentStageAdjustmentMap : IEntityTypeConfiguration<ProjectPaymentStageAdjustment>
    {
        public void Configure(EntityTypeBuilder<ProjectPaymentStageAdjustment> builder)
        {
            builder
                .ToTable(nameof(ProjectPaymentStageAdjustment))
                .HasKey(ppsa => ppsa.Id);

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
                .Property(e => e.ProjectVarianceId)
                .IsRequired();

            builder
                .Property(e => e.AdjustmentAmount)
                .HasPrecision(18, 2)
                .IsRequired();

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            // Configure relationships
            builder
                .HasOne(ppsa => ppsa.Project)
                .WithMany()
                .HasForeignKey(ppsa => ppsa.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            builder
                .HasOne(ppsa => ppsa.ProjectPaymentTermStage)
                .WithMany()
                .HasForeignKey(ppsa => ppsa.ProjectPaymentTermStageId)
                .OnDelete(DeleteBehavior.NoAction);

            builder
                .HasOne(ppsa => ppsa.ProjectVariance)
                .WithMany()
                .HasForeignKey(ppsa => ppsa.ProjectVarianceId)
                .OnDelete(DeleteBehavior.Cascade);

            // Indexes
            builder.HasIndex(e => e.ProjectId)
                .HasDatabaseName("IX_ProjectPaymentStageAdjustment_ProjectId");

            builder.HasIndex(e => e.ProjectPaymentTermStageId)
                .HasDatabaseName("IX_ProjectPaymentStageAdjustment_ProjectPaymentTermStageId");

            builder.HasIndex(e => e.ProjectVarianceId)
                .HasDatabaseName("IX_ProjectPaymentStageAdjustment_ProjectVarianceId");

            // Unique constraint: one adjustment per variance per stage
            builder.HasIndex(e => new { e.ProjectVarianceId, e.ProjectPaymentTermStageId })
                .IsUnique()
                .HasDatabaseName("IX_ProjectPaymentStageAdjustment_VarianceId_StageId");
        }
    }
}
