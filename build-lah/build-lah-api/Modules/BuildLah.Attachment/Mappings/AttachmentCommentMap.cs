using BuildLah.Attachment.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Attachment.Mappings
{
    public class AttachmentCommentMap : IEntityTypeConfiguration<AttachmentComment>
    {
        public void Configure(EntityTypeBuilder<AttachmentComment> builder)
        {
            builder
                .ToTable(nameof(AttachmentComment))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.AttachmentId)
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

            // Configure relationship with Attachment
            builder
                .HasOne(ac => ac.Attachment)
                .WithMany()
                .HasForeignKey(ac => ac.AttachmentId)
                .OnDelete(DeleteBehavior.Cascade);

            // Create indexes for efficient querying
            builder
                .HasIndex(ac => ac.AttachmentId)
                .HasDatabaseName("IX_AttachmentComment_AttachmentId");

            builder
                .HasIndex(ac => ac.CommentedBy)
                .HasDatabaseName("IX_AttachmentComment_CommentedBy");

            builder
                .HasIndex(ac => ac.CreatedAt)
                .HasDatabaseName("IX_AttachmentComment_CreatedAt");
        }
    }
}

