using BuildLah.Project.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class ProjectCommentMap : IEntityTypeConfiguration<ProjectComment>
    {
        public void Configure(EntityTypeBuilder<ProjectComment> builder)
        {
            builder
                .ToTable(nameof(ProjectComment))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.ProjectId)
                .IsRequired();

            builder
                .Property(e => e.CommentedBy)
                .IsRequired();

            builder
                .Property(e => e.Comment)
                .IsRequired()
                .HasMaxLength(4000);

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            // Configure relationship with Project
            builder
                .HasOne(pc => pc.Project)
                .WithMany(p => p.ProjectComments)
                .HasForeignKey(pc => pc.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            // Create indexes for efficient querying
            builder
                .HasIndex(pc => pc.ProjectId)
                .HasDatabaseName("IX_ProjectComment_ProjectId");

            builder
                .HasIndex(pc => pc.CommentedBy)
                .HasDatabaseName("IX_ProjectComment_CommentedBy");

            builder
                .HasIndex(pc => pc.CreatedAt)
                .HasDatabaseName("IX_ProjectComment_CreatedAt");
        }
    }
}

