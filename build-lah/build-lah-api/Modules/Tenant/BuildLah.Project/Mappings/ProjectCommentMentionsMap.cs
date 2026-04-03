using BuildLah.Project.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class ProjectCommentMentionsMap : IEntityTypeConfiguration<ProjectCommentMentions>
    {
        public void Configure(EntityTypeBuilder<ProjectCommentMentions> builder)
        {
            builder
                .ToTable(nameof(ProjectCommentMentions))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.ProjectCommentId)
                .IsRequired();

            builder
                .Property(e => e.MentionedUserId)
                .IsRequired();

            // Relationship with ProjectComment
            builder
                .HasOne(e => e.ProjectComment)
                .WithMany(pc => pc.Mentions)
                .HasForeignKey(e => e.ProjectCommentId)
                .OnDelete(DeleteBehavior.Cascade);

            // Relationship with TenantUser (MentionedUser)
            builder
                .HasOne(e => e.MentionedUser)
                .WithMany()
                .HasForeignKey(e => e.MentionedUserId)
                .OnDelete(DeleteBehavior.Restrict);

            // Composite index to prevent duplicate mentions on the same comment
            builder
                .HasIndex(e => new { e.ProjectCommentId, e.MentionedUserId })
                .IsUnique()
                .HasDatabaseName("IX_ProjectCommentMentions_ProjectCommentId_MentionedUserId");

            // Performance indexes
            builder.HasIndex(e => e.ProjectCommentId)
                .HasDatabaseName("IX_ProjectCommentMentions_ProjectCommentId");

            builder.HasIndex(e => e.MentionedUserId)
                .HasDatabaseName("IX_ProjectCommentMentions_MentionedUserId");
        }
    }
}

