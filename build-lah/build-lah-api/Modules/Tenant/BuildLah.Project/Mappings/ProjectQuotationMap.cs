using BuildLah.Project.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class ProjectQuotationMap : IEntityTypeConfiguration<Domains.ProjectQuotation>
    {
        public void Configure(EntityTypeBuilder<Domains.ProjectQuotation> builder)
        {
            builder
                .ToTable(nameof(Domains.ProjectQuotation))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.QuotationNumber)
                .IsRequired();
            
            builder
                .Property(e => e.QuotationCode)
                .HasMaxLength(50)
                .IsRequired();

            builder
                .Property(e => e.RevisionNumber)
                .IsRequired();

            builder
                .Property(e => e.IsConfirmed)
                .HasDefaultValue(false);

            builder
                .Property(e => e.LeadId)
                .IsRequired();

            builder
                .Property(e => e.Status)
                .HasConversion<int>()
                .IsRequired();

            builder
                .Property(e => e.CreatedBy)
                .IsRequired();

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            builder
                .Property(e => e.DiscountPercentage)
                .HasColumnType("decimal(5,2)");

            builder
                .Property(e => e.DiscountAmount)
                .HasColumnType("decimal(18,2)");

            builder
                .Property(e => e.TotalAmount)
                .HasColumnType("decimal(18,2)");

            builder
                .Property(e => e.PaymentTermId)
                .IsRequired(false);

            // Indexes
            builder.HasIndex(e => e.LeadId);
            builder.HasIndex(e => e.QuotationCode).IsUnique();
            
            // Business rule: Only one confirmed quotation per project
            builder.HasIndex(e => new { ProjectId = e.LeadId, e.IsConfirmed })
                .HasDatabaseName("IX_ProjectQuotation_ProjectId_IsConfirmed")
                .HasFilter("[IsConfirmed] = 1");

            builder
                .Property(e => e.ShowDiscountColumn)
                .HasDefaultValue(true);

            builder
                .Property(e => e.ShowTaxColumn)
                .HasDefaultValue(true);

            builder
                .HasMany(e => e.Rows)
                .WithOne(e => e.ProjectQuotation)
                .HasForeignKey(e => e.ProjectQuotationId)
                .OnDelete(DeleteBehavior.Cascade);

            builder
                .HasOne(e => e.Lead)
                .WithMany()
                .HasForeignKey(e => e.LeadId)
                .OnDelete(DeleteBehavior.ClientCascade)
                .IsRequired();
        }
    }
}