using BuildLah.Project.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class ProjectTaskBoardItemAssigneeMap : IEntityTypeConfiguration<ProjectTaskBoardItemAssignee>
    {
        public void Configure(EntityTypeBuilder<ProjectTaskBoardItemAssignee> builder)
        {
            builder
                .ToTable(nameof(ProjectTaskBoardItemAssignee))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            // Relationship with ProjectTaskBoardItem
            builder
                .HasOne(e => e.ProjectTaskBoardItem)
                .WithMany(ptbi => ptbi.Assignees)
                .HasForeignKey(e => e.ProjectTaskBoardItemId)
                .OnDelete(DeleteBehavior.Cascade);

            // Relationship with TenantUser (Assignee)
            builder
                .HasOne(e => e.AssigneeUser)
                .WithMany()
                .HasForeignKey(e => e.AssigneeUserId)
                .OnDelete(DeleteBehavior.Restrict);

            // Composite index to prevent duplicate assignees on the same task board item
            builder
                .HasIndex(e => new { e.ProjectTaskBoardItemId, e.AssigneeUserId })
                .IsUnique()
                .HasDatabaseName("IX_ProjectTaskBoardItemAssignee_ItemId_UserId");

            // Performance indexes
            builder.HasIndex(e => e.ProjectTaskBoardItemId)
                .HasDatabaseName("IX_ProjectTaskBoardItemAssignee_ProjectTaskBoardItemId");

            builder.HasIndex(e => e.AssigneeUserId)
                .HasDatabaseName("IX_ProjectTaskBoardItemAssignee_AssigneeUserId");
        }
    }
}

