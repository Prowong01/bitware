using BuildLah.Project.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class ProjectCategoryCostEstimateMap : IEntityTypeConfiguration<ProjectCategoryCostEstimate>
    {
        public void Configure(EntityTypeBuilder<ProjectCategoryCostEstimate> builder)
        {
            builder.ToTable("ProjectCategoryCostEstimates");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.ProjectId)
                .IsRequired();

            builder.Property(x => x.CategoryId)
                .IsRequired();

            builder.Property(x => x.VendorQuoteReceived)
                .HasColumnType("decimal(18,2)")
                .IsRequired();

            builder.Property(x => x.CreatedAt)
                .IsRequired();

            // Unique constraint - one estimate per project per category
            builder.HasIndex(x => new { x.ProjectId, x.CategoryId })
                .IsUnique();

            builder.HasIndex(x => x.ProjectId);
            builder.HasIndex(x => x.CategoryId);

            // Relationships
            builder.HasOne(x => x.Project)
                .WithMany()
                .HasForeignKey(x => x.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(x => x.Category)
                .WithMany()
                .HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
