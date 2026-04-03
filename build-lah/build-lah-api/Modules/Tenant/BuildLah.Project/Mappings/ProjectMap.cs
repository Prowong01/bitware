using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using BuildLah.Project.Models;

namespace BuildLah.Project.Mappings
{
    public class ProjectMap : IEntityTypeConfiguration<Domains.Project>
    {
        public void Configure(EntityTypeBuilder<Domains.Project> builder)
        {
            builder
                .ToTable(nameof(Domains.Project))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.ProjectNumber)
                .IsRequired();

            builder
                .Property(e => e.ProjectCode)
                .HasMaxLength(255)
                .IsRequired();

            builder
                .Property(e => e.ProjectName)
                .HasMaxLength(255);

            builder
                .Property(e => e.PublicUrl)
                .HasMaxLength(1000)
                .IsRequired(false);

            builder
                .Property(e => e.Status)
                .HasConversion<int>()
                .IsRequired();

            builder
                .Property(e => e.QuotationId)
                .IsRequired();

            builder
                .Property(e => e.LeadId)
                .IsRequired();

            builder
                .HasOne(e => e.Lead)
                .WithMany()
                .HasForeignKey(e => e.LeadId)
                .OnDelete(DeleteBehavior.Restrict);

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            builder
                .Property(e => e.Amount)
                .HasColumnType("decimal(18,2)")
                .IsRequired();

            builder
                .Property(e => e.OriginalAmount)
                .HasColumnType("decimal(18,2)")
                .IsRequired();

            builder
                .Property(e => e.ProjectProgress)
                .HasColumnType("decimal(18,2)")
                .IsRequired();

            builder
                .Property(e => e.CreditBalance)
                .HasColumnType("decimal(18,2)")
                .HasDefaultValue(0);

            // Indexes
            builder.HasIndex(e => e.QuotationId);
            builder.HasIndex(e => e.Status);
            builder.HasIndex(e => e.CreatedAt);

            // Unique indexes to prevent duplicate project codes and numbers
            builder.HasIndex(e => e.ProjectCode)
                .IsUnique()
                .HasDatabaseName("IX_Project_ProjectCode_Unique");

            builder.HasIndex(e => e.ProjectNumber)
                .IsUnique()
                .HasDatabaseName("IX_Project_ProjectNumber_Unique");
        }
    }
}