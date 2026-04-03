using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class SiteUpdateFormMap : IEntityTypeConfiguration<Domains.SiteUpdateForm>
    {
        public void Configure(EntityTypeBuilder<Domains.SiteUpdateForm> builder)
        {
            builder
                .ToTable(nameof(Domains.SiteUpdateForm))
                .HasKey(s => s.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.ProjectId)
                .IsRequired();

            builder
                .Property(e => e.ProjectManagerId)
                .IsRequired();

            builder
                .Property(e => e.Updates)
                .HasMaxLength(4000)
                .IsRequired();

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            builder
                .Property(e => e.CreatedBy)
                .IsRequired();

            builder
                .Property(e => e.DocumentAttachmentId)
                .IsRequired(false);

            builder
                .Property(e => e.Status)
                .HasConversion<int>()
                .IsRequired()
                .HasDefaultValue(Models.FormStatus.Submitted);

            builder.HasIndex(e => e.ProjectId);
            builder.HasIndex(e => e.ProjectManagerId);
            builder.HasIndex(e => e.CreatedBy);
            builder.HasIndex(e => e.CreatedAt);
            builder.HasIndex(e => e.Status);

            builder
                .HasOne(e => e.Project)
                .WithMany()
                .HasForeignKey(e => e.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            builder
                .HasOne(e => e.ProjectManager)
                .WithMany()
                .HasForeignKey(e => e.ProjectManagerId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}

