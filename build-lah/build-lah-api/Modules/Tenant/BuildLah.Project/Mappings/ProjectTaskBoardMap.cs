using BuildLah.Project.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class ProjectTaskBoardMap : IEntityTypeConfiguration<ProjectTaskBoard>
    {
        public void Configure(EntityTypeBuilder<ProjectTaskBoard> builder)
        {
            builder
                .ToTable(nameof(ProjectTaskBoard))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.ProjectId)
                .IsRequired();

            builder
                .Property(e => e.TaskBoardName)
                .IsRequired()
                .HasMaxLength(255);

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            // Configure relationship with Project
            builder
                .HasOne(ptb => ptb.Project)
                .WithMany(p => p.ProjectTaskBoards)
                .HasForeignKey(ptb => ptb.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            // Create indexes for efficient querying
            builder
                .HasIndex(ptb => ptb.ProjectId)
                .HasDatabaseName("IX_ProjectTaskBoard_ProjectId");

            builder
                .HasIndex(ptb => ptb.CreatedAt)
                .HasDatabaseName("IX_ProjectTaskBoard_CreatedAt");
        }
    }
}

