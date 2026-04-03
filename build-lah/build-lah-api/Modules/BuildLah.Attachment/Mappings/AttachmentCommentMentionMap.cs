using BuildLah.Attachment.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Attachment.Mappings
{
    public class AttachmentCommentMentionMap : IEntityTypeConfiguration<AttachmentCommentMention>
    {
        public void Configure(EntityTypeBuilder<AttachmentCommentMention> builder)
        {
            builder
                .ToTable(nameof(AttachmentCommentMention))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.AttachmentCommentId)
                .IsRequired();

            builder
                .Property(e => e.MentionedUserId)
                .IsRequired();

            // Configure relationship with AttachmentComment
            builder
                .HasOne(acm => acm.AttachmentComment)
                .WithMany(ac => ac.AttachmentCommentMentions)
                .HasForeignKey(acm => acm.AttachmentCommentId)
                .OnDelete(DeleteBehavior.Cascade);

            // Create indexes for efficient querying
            builder
                .HasIndex(acm => acm.AttachmentCommentId)
                .HasDatabaseName("IX_AttachmentCommentMention_AttachmentCommentId");

            builder
                .HasIndex(acm => acm.MentionedUserId)
                .HasDatabaseName("IX_AttachmentCommentMention_MentionedUserId");
        }
    }
}

