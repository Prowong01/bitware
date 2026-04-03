using BuildLah.Project.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class ProjectTaskBoardItemMap : IEntityTypeConfiguration<ProjectTaskBoardItem>
    {
        public void Configure(EntityTypeBuilder<ProjectTaskBoardItem> builder)
        {
            builder
                .ToTable(nameof(ProjectTaskBoardItem))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.TaskBoardId)
                .IsRequired();

            builder
                .Property(e => e.IsHeader)
                .IsRequired();

            builder
                .Property(e => e.HeaderText)
                .HasMaxLength(255);

            builder
                .Property(e => e.TaskName)
                .HasMaxLength(500);

            builder
                .Property(e => e.DisplayOrder)
                .IsRequired();

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            // Configure relationship with ProjectTaskBoard
            builder
                .HasOne(ptbi => ptbi.TaskBoard)
                .WithMany(ptb => ptb.TaskBoardItems)
                .HasForeignKey(ptbi => ptbi.TaskBoardId)
                .OnDelete(DeleteBehavior.Cascade);

            // Create indexes for efficient querying
            builder
                .HasIndex(ptbi => ptbi.TaskBoardId)
                .HasDatabaseName("IX_ProjectTaskBoardItem_TaskBoardId");

            builder
                .HasIndex(ptbi => new { ptbi.TaskBoardId, ptbi.DisplayOrder })
                .HasDatabaseName("IX_ProjectTaskBoardItem_TaskBoardId_DisplayOrder");
        }
    }
}

