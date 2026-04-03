using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Attachment.Mappings
{
    public class AttachmentMap : IEntityTypeConfiguration<Domains.Attachment>
    {
        public void Configure(EntityTypeBuilder<Domains.Attachment> builder)
        {
            builder
                .ToTable(nameof(Domains.Attachment))
                .HasKey(x => x.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            // Properties
            builder.Property(a => a.IsPinned)
                .HasDefaultValue(false);

            // Create index for efficient querying
            builder.HasIndex(x => new { x.ReferenceId, x.Module, x.SubModule })
                .HasDatabaseName("IX_Attachment_ReferenceId_Module_SubModule");

            builder.HasIndex(x => x.BlobPath)
                .HasDatabaseName("IX_Attachment_BlobPath");

            builder.HasIndex(x => x.CreatedAt)
                .HasDatabaseName("IX_Attachment_CreatedAt");

            builder.HasIndex(x => x.FolderId)
                .HasDatabaseName("IX_Attachment_FolderId");

            builder.HasIndex(x => x.IsPinned)
                .HasDatabaseName("IX_Attachment_IsPinned");

            // Relationships
            builder.HasOne(a => a.Folder)
                .WithMany(f => f.Attachments)
                .HasForeignKey(a => a.FolderId)
                .OnDelete(DeleteBehavior.SetNull);
        }
    }
}