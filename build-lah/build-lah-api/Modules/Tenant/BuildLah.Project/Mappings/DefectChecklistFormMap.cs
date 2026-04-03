using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class DefectChecklistFormMap : IEntityTypeConfiguration<Domains.DefectChecklistForm>
    {
        public void Configure(EntityTypeBuilder<Domains.DefectChecklistForm> builder)
        {
            builder
                .ToTable(nameof(Domains.DefectChecklistForm))
                .HasKey(d => d.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.ProjectId)
                .IsRequired();

            builder
                .Property(e => e.ProjectName)
                .HasMaxLength(255)
                .IsRequired();

            builder
                .Property(e => e.Checklist)
                .HasColumnType("nvarchar(max)")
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

            // Indexes
            builder.HasIndex(e => e.ProjectId).IsUnique();
            builder.HasIndex(e => e.CreatedBy);
            builder.HasIndex(e => e.CreatedAt);
            builder.HasIndex(e => e.Status);

            // Relationships
            builder
                .HasOne(e => e.Project)
                .WithOne(p => p.DefectChecklistForm)
                .HasForeignKey<Domains.DefectChecklistForm>(e => e.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
