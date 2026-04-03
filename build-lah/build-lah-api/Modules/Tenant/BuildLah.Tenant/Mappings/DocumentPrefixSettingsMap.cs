using BuildLah.Tenant.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Tenant.Mappings
{
    public class DocumentPrefixSettingsMap : IEntityTypeConfiguration<DocumentPrefixSettings>
    {
        public void Configure(EntityTypeBuilder<DocumentPrefixSettings> builder)
        {
            builder.ToTable("DocumentPrefixSettings");

            builder.HasKey(dns => dns.Id);

            builder.Property(dns => dns.Id)
                .ValueGeneratedOnAdd();

            // Project prefix
            builder.Property(dns => dns.ProjectPrefix)
                .HasMaxLength(10)
                .IsRequired()
                .HasDefaultValue("P");

            // Quotation prefix
            builder.Property(dns => dns.QuotationPrefix)
                .HasMaxLength(10)
                .IsRequired()
                .HasDefaultValue("Q");

            // Variance Order prefix
            builder.Property(dns => dns.VarianceOrderPrefix)
                .HasMaxLength(10)
                .IsRequired()
                .HasDefaultValue("VO");

            // Client Invoice prefix
            builder.Property(dns => dns.ClientInvoicePrefix)
                .HasMaxLength(10)
                .IsRequired()
                .HasDefaultValue("INV");

            // Client Payment prefix
            builder.Property(dns => dns.ClientPaymentPrefix)
                .HasMaxLength(10)
                .IsRequired()
                .HasDefaultValue("PMT");

            // Vendor Invoice prefix
            builder.Property(dns => dns.VendorInvoicePrefix)
                .HasMaxLength(10)
                .IsRequired()
                .HasDefaultValue("VINV");

            // Vendor Payment prefix
            builder.Property(dns => dns.VendorPaymentPrefix)
                .HasMaxLength(10)
                .IsRequired()
                .HasDefaultValue("VPMT");

            builder.Property(dns => dns.CreatedAt)
                .IsRequired();

            builder.Property(dns => dns.ModifiedAt);

            // Indexes for performance
            builder.HasIndex(dns => dns.CreatedAt);
        }
    }
}
