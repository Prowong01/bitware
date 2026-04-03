using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class PaymentTermMap : IEntityTypeConfiguration<Domains.PaymentTerm>
    {
        public void Configure(EntityTypeBuilder<Domains.PaymentTerm> builder)
        {
            builder
                .ToTable(nameof(Domains.PaymentTerm))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.Name)
                .HasMaxLength(255)
                .IsRequired();

            builder
                .Property(e => e.IsDefault)
                .HasDefaultValue(false)
                .IsRequired();

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            builder
                .Property(e => e.IsDeleted)
                .HasDefaultValue(false);

            // Indexes
            builder.HasIndex(e => e.Name);
            builder.HasIndex(e => e.IsDefault);
            builder.HasIndex(e => e.IsDeleted);
            builder.HasIndex(e => e.CreatedAt);

            // Soft delete filter
            builder.HasQueryFilter(e => !e.IsDeleted);
        }
    }
}