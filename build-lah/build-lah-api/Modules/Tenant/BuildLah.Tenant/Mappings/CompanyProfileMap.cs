using BuildLah.Tenant.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Tenant.Mappings
{
    public class CompanyProfileMap : IEntityTypeConfiguration<CompanyProfile>
    {
        public void Configure(EntityTypeBuilder<CompanyProfile> builder)
        {
            builder.ToTable("CompanyProfiles");

            builder.HasKey(cp => cp.Id);

            builder.Property(cp => cp.CompanyName)
                .HasMaxLength(200)
                .IsRequired();

            builder.Property(cp => cp.CompanyRegistrationNumber)
                .HasMaxLength(100);

            builder.Property(cp => cp.EmailAddress)
                .HasMaxLength(200);

            builder.Property(cp => cp.ContactNumber)
                .HasMaxLength(50);

            builder.Property(cp => cp.CompanyAddress)
                .HasMaxLength(500);

            builder.Property(cp => cp.Currency)
                .HasMaxLength(10);

            builder.Property(cp => cp.CreatedAt)
                .IsRequired();

            builder.Property(cp => cp.ModifiedAt);

            // Foreign key relationship to Attachment
            builder.HasOne(cp => cp.LogoAttachment)
                .WithMany()
                .HasForeignKey(cp => cp.LogoAttachmentId)
                .OnDelete(DeleteBehavior.SetNull);
        }
    }
}
