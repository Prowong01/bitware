using BuildLah.Project.Domains;
using BuildLah.Project.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class ProjectPaymentTermStageMap : IEntityTypeConfiguration<ProjectPaymentTermStage>
    {
        public void Configure(EntityTypeBuilder<ProjectPaymentTermStage> builder)
        {
            builder
                .ToTable(nameof(ProjectPaymentTermStage))
                .HasKey(ppts => ppts.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.ProjectPaymentTermId)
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
                .HasPrecision(18, 2)
                .IsRequired();

            builder
                .Property(e => e.Status)
                .HasConversion<int>()
                .IsRequired()
                .HasDefaultValue(PaymentStageStatus.NotDue);

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            // Configure relationship with ProjectPaymentTerm
            builder
                .HasOne(ppts => ppts.ProjectPaymentTerm)
                .WithMany(ppt => ppt.Stages)
                .HasForeignKey(ppts => ppts.ProjectPaymentTermId)
                .OnDelete(DeleteBehavior.Cascade);

            // Indexes
            builder.HasIndex(e => e.ProjectPaymentTermId)
                .HasDatabaseName("IX_ProjectPaymentTermStage_ProjectPaymentTermId");

            builder.HasIndex(e => new { e.ProjectPaymentTermId, e.StageNumber })
                .IsUnique()
                .HasDatabaseName("IX_ProjectPaymentTermStage_ProjectPaymentTermId_StageNumber");

            builder.HasIndex(e => e.Status)
                .HasDatabaseName("IX_ProjectPaymentTermStage_Status");
        }
    }
}
