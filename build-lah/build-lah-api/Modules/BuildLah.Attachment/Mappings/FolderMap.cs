using BuildLah.Attachment.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Attachment.Mappings
{
    public class FolderMap : IEntityTypeConfiguration<Folder>
    {
        public void Configure(EntityTypeBuilder<Folder> builder)
        {
            builder.ToTable("Folders");
            builder.HasKey(f => f.Id);

            builder.Property(f => f.Id)
                .ValueGeneratedOnAdd();

            // Properties
            builder.Property(f => f.Name)
                .IsRequired()
                .HasMaxLength(255);

            builder.Property(f => f.Path)
                .IsRequired()
                .HasMaxLength(2000);

            builder.Property(f => f.Color)
                .HasMaxLength(50);

            builder.Property(f => f.ReferenceId)
                .IsRequired();

            builder.Property(f => f.Module)
                .IsRequired();

            builder.Property(f => f.IsPinned)
                .HasDefaultValue(false);

            builder.Property(f => f.DisplayOrder)
                .HasDefaultValue(0);

            // Optimized composite indexes for common query patterns
            builder.HasIndex(f => new { f.ReferenceId, f.Module, f.ParentFolderId })
                .HasDatabaseName("IX_Folders_ReferenceId_Module_ParentFolderId");

            builder.HasIndex(f => f.ParentFolderId)
                .HasDatabaseName("IX_Folders_ParentFolderId");

            builder.HasIndex(f => f.Path)
                .HasDatabaseName("IX_Folders_Path");

            builder.HasIndex(f => f.IsDeleted)
                .HasDatabaseName("IX_Folders_IsDeleted");

            builder.HasIndex(f => f.IsPinned)
                .HasDatabaseName("IX_Folders_IsPinned");

            // Relationships
            builder.HasOne(f => f.ParentFolder)
                .WithMany(f => f.ChildFolders)
                .HasForeignKey(f => f.ParentFolderId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasMany(f => f.Attachments)
                .WithOne(a => a.Folder)
                .HasForeignKey(a => a.FolderId)
                .OnDelete(DeleteBehavior.SetNull);
        }
    }
}
