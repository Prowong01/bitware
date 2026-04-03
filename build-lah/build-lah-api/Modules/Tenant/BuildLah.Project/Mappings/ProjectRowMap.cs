
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using BuildLah.Inventory.Models;

namespace BuildLah.Project.Mappings
{
    public class ProjectRowMap : IEntityTypeConfiguration<Domains.ProjectRow>
    {
        public void Configure(EntityTypeBuilder<Domains.ProjectRow> builder)
        {
            builder
                .ToTable(nameof(Domains.ProjectRow))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.CategoryId);

            builder
                .Property(e => e.Index)
                .IsRequired()
                .HasDefaultValue(0);

            builder
                .Property(e => e.ProjectQuotationId);

            builder
                .Property(e => e.ProjectVarianceId);

            builder
                .Property(e => e.IsSubHeading)
                .HasDefaultValue(false);

            builder
                .Property(e => e.Description)
                .HasMaxLength(1000);

            builder
                .Property(e => e.CostPerUnit)
                .HasColumnType("decimal(18,2)");

            builder
                .Property(e => e.UnitPrice)
                .HasColumnType("decimal(18,2)");

            builder
                .Property(e => e.DiscountAmount)
                .HasColumnType("decimal(18,2)");

            builder
                .Property(e => e.DiscountPercentage)
                .HasColumnType("decimal(5,2)");
            
            builder
                .Property(e => e.ItemName)
                .HasMaxLength(255);

            builder
                .Property(e => e.TaxPercentage)
                .HasColumnType("decimal(5,2)");

            builder
                .Property(e => e.Amount)
                .HasColumnType("decimal(18,2)");

            builder
                .Property(e => e.IsHightlight)
                .HasDefaultValue(false);

            builder
                .Property(e => e.IsOmission)
                .IsRequired()
                .HasDefaultValue(false);

            // Indexes
            builder.HasIndex(e => e.ProjectQuotationId);
            builder.HasIndex(e => e.ProjectVarianceId);
            builder.HasIndex(e => e.CategoryId);
            builder.HasIndex(e => e.Index);
            builder.HasIndex(e => e.ParentRowId);
            builder.HasIndex(e => e.IsSubHeading);

            builder
                .HasOne(e => e.ProjectQuotation)
                .WithMany(e => e.Rows)
                .HasForeignKey(e => e.ProjectQuotationId)
                .OnDelete(DeleteBehavior.Cascade);

            builder
                .HasOne(e => e.ProjectVariance)
                .WithMany(e => e.Rows)
                .HasForeignKey(e => e.ProjectVarianceId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
