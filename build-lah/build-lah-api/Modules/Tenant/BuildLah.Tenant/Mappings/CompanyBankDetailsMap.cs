using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Tenant.Mappings
{
    public class CompanyBankDetailsMap : IEntityTypeConfiguration<Domains.CompanyBankDetails>
    {
        public void Configure(EntityTypeBuilder<Domains.CompanyBankDetails> builder)
        {
            builder
                .ToTable(nameof(Domains.CompanyBankDetails))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.BankName)
                .HasMaxLength(200)
                .IsRequired();

            builder
                .Property(e => e.AccountName)
                .HasMaxLength(200)
                .IsRequired();

            builder
                .Property(e => e.AccountNumber)
                .HasMaxLength(50)
                .IsRequired();

            builder
                .Property(e => e.IsDefault)
                .HasDefaultValue(false);

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            builder
                .Property(e => e.IsDeleted)
                .HasDefaultValue(false);

            // Indexes
            builder.HasIndex(e => e.IsDefault);
            builder.HasIndex(e => e.IsDeleted);
            builder.HasIndex(e => e.CreatedAt);

            // Composite index for default and soft delete
            builder.HasIndex(e => new { e.IsDefault, e.IsDeleted });
        }
    }
}
