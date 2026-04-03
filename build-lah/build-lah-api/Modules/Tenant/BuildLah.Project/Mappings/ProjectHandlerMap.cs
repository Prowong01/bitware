using BuildLah.Project.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class ProjectHandlerMap : IEntityTypeConfiguration<ProjectHandler>
    {
        public void Configure(EntityTypeBuilder<ProjectHandler> builder)
        {
            builder
                .ToTable(nameof(ProjectHandler))
                .HasKey(ph => ph.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            // Configure relationship with Project
            builder
                .HasOne(ph => ph.Project)
                .WithMany(p => p.ProjectHandlers)
                .HasForeignKey(ph => ph.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            // Configure relationship with TenantUser
            builder
                .HasOne(ph => ph.User)
                .WithMany()
                .HasForeignKey(ph => ph.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            // Create indexes for efficient querying
            builder
                .HasIndex(ph => ph.ProjectId)
                .HasDatabaseName("IX_ProjectHandler_ProjectId");

            builder
                .HasIndex(ph => ph.UserId)
                .HasDatabaseName("IX_ProjectHandler_UserId");

            // Unique constraint to prevent duplicate assignments
            builder
                .HasIndex(ph => new { ph.ProjectId, ph.UserId })
                .IsUnique()
                .HasDatabaseName("IX_ProjectHandler_ProjectId_UserId_Unique");
        }
    }
}

