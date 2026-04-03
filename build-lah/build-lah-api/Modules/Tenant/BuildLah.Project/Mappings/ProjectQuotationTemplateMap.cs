using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Project.Mappings
{
    public class ProjectQuotationTemplateMap : IEntityTypeConfiguration<Domains.ProjectQuotationTemplate>
    {
        public void Configure(EntityTypeBuilder<Domains.ProjectQuotationTemplate> builder)
        {
            builder
                .ToTable(nameof(Domains.ProjectQuotationTemplate))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.TemplateName)
                .HasMaxLength(255)
                .IsRequired();

            builder
                .Property(e => e.TemplateContent)
                .IsRequired();

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            builder
                .Property(e => e.IsDeleted)
                .HasDefaultValue(false);

            // Indexes
            builder
                .HasIndex(e => new {e.TemplateName, e.IsDeleted})
                .IsUnique();

            builder.HasIndex(e => e.IsDeleted);
            builder.HasIndex(e => e.CreatedAt);
            // Soft delete filter
            builder.HasQueryFilter(e => !e.IsDeleted);
        }
    }
}
