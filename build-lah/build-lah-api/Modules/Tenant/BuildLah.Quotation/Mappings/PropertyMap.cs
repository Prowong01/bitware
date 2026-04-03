using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Lead.Mappings
{
    public class PropertyMap : IEntityTypeConfiguration<Domains.Property>
    {
        public void Configure(EntityTypeBuilder<Domains.Property> builder)
        {
            builder
                .ToTable(nameof(Domains.Property))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.PropertyName)
                .IsRequired()
                .HasMaxLength(256);

            builder
                .Property(e => e.Address)
                .IsRequired()
                .HasMaxLength(512);

            builder
                .Property(e => e.Country)
                .IsRequired()
                .HasMaxLength(100);

            builder
                .Property(e => e.PostCode)
                .IsRequired()
                .HasMaxLength(20);

            builder
                .Property(e => e.City)
                .IsRequired()
                .HasMaxLength(100);

            builder
                .Property(e => e.State)
                .IsRequired()
                .HasMaxLength(100);
        }
    }
}