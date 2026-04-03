using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class WarrantyFormMap : IEntityTypeConfiguration<Domains.WarrantyForm>
    {
        public void Configure(EntityTypeBuilder<Domains.WarrantyForm> builder)
        {
            builder
                .ToTable(nameof(Domains.WarrantyForm))
                .HasKey(w => w.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.ProjectId)
                .IsRequired();

            builder
                .Property(e => e.ClientName)
                .HasMaxLength(500)
                .IsRequired(false);

            builder
                .Property(e => e.ContactName)
                .HasMaxLength(500)
                .IsRequired(false);

            builder
                .Property(e => e.ContactAddress)
                .HasMaxLength(1000)
                .IsRequired(false);

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            builder
                .Property(e => e.ProjectCode)
                .HasMaxLength(255)
                .IsRequired(false);

            builder
                .Property(e => e.ConsultantUserId)
                .IsRequired();

            builder
                .Property(e => e.RequiredWorkingDays)
                .IsRequired();

            builder
                .Property(e => e.DateOfHandover)
                .IsRequired();

            builder
                .Property(e => e.WarrantyValidUntilDate)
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
            builder.HasIndex(e => e.ProjectId).IsUnique(); // Enforce 1-to-1 relationship
            builder.HasIndex(e => e.ConsultantUserId);
            builder.HasIndex(e => e.CreatedBy);
            builder.HasIndex(e => e.CreatedAt);
            builder.HasIndex(e => e.DateOfHandover);
            builder.HasIndex(e => e.WarrantyValidUntilDate);
            builder.HasIndex(e => e.Status);

            // Relationships
            // 1-to-1 relationship with Project
            builder
                .HasOne(e => e.Project)
                .WithOne(p => p.WarrantyForm)
                .HasForeignKey<Domains.WarrantyForm>(e => e.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            // Many-to-one relationship with ConsultantUser
            builder
                .HasOne(e => e.ConsultantUser)
                .WithMany()
                .HasForeignKey(e => e.ConsultantUserId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}

