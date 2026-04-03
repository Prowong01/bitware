using BuildLah.Project.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class ProjectPaymentTimelineMap : IEntityTypeConfiguration<ProjectPaymentTimeline>
    {
        public void Configure(EntityTypeBuilder<ProjectPaymentTimeline> builder)
        {
            builder
                .ToTable(nameof(ProjectPaymentTimeline))
                .HasKey(ppt => ppt.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.Description)
                .HasMaxLength(1000)
                .IsRequired(false);

            builder
                .Property(e => e.DueDate)
                .IsRequired(false);

            builder
                .Property(e => e.Status)
                .HasConversion<int>()
                .IsRequired();

            builder
                .Property(e => e.Remark)
                .HasMaxLength(2000)
                .IsRequired(false);

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            // Configure relationship with Project
            builder
                .HasOne(ppt => ppt.Project)
                .WithMany(p => p.ProjectPaymentTimelines)
                .HasForeignKey(ppt => ppt.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            // Configure relationship with ProjectPaymentTermStage
            builder
                .HasOne(ppt => ppt.ProjectPaymentTermStage)
                .WithMany()
                .HasForeignKey(ppt => ppt.ProjectPaymentTermStageId)
                .OnDelete(DeleteBehavior.Restrict);

            // Indexes
            builder.HasIndex(e => e.ProjectId)
                .HasDatabaseName("IX_ProjectPaymentTimeline_ProjectId");

            builder.HasIndex(e => e.Status)
                .HasDatabaseName("IX_ProjectPaymentTimeline_Status");

            builder.HasIndex(e => e.DueDate)
                .HasDatabaseName("IX_ProjectPaymentTimeline_DueDate");

            builder.HasIndex(e => new { e.ProjectId, e.Status })
                .HasDatabaseName("IX_ProjectPaymentTimeline_ProjectId_Status");
        }
    }
}

