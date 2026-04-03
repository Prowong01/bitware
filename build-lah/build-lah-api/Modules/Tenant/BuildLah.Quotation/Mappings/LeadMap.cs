using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Lead.Mappings
{
    public class LeadMap : IEntityTypeConfiguration<Domains.Lead>
    {
        public void Configure(EntityTypeBuilder<Domains.Lead> builder)
        {
            builder
                .ToTable(nameof(Domains.Lead))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.Remark)
                .HasMaxLength(2000);

            // Relationships
            builder
                .HasOne(e => e.Property)
                .WithMany()
                .HasForeignKey(e => e.PropertyId)
                .OnDelete(DeleteBehavior.ClientCascade);

            builder
                .HasOne(e => e.Handler)
                .WithMany()
                .HasForeignKey(e => e.HandlerId)
                .OnDelete(DeleteBehavior.ClientCascade);

            builder
                .HasOne(e => e.Client)
                .WithMany()
                .HasForeignKey(e => e.ClientId)
                .OnDelete(DeleteBehavior.ClientCascade);

            builder
                .HasMany(e => e.Activities)
                .WithOne(a => a.Lead)
                .HasForeignKey(a => a.LeadId)
                .OnDelete(DeleteBehavior.ClientCascade);

            // Performance optimizations - Add indexes for common queries
            builder.HasIndex(e => e.Status)
                .HasDatabaseName("IX_Lead_Status");

            builder.HasIndex(e => e.Source)
                .HasDatabaseName("IX_Lead_Source");

            builder.HasIndex(e => e.PropertyType)
                .HasDatabaseName("IX_Lead_PropertyType");

            builder.HasIndex(e => e.HandlerId)
                .HasDatabaseName("IX_Lead_HandlerId");

            builder.HasIndex(e => e.ClientId)
                .HasDatabaseName("IX_Lead_ClientId");

            builder.HasIndex(e => e.CreatedAt)
                .HasDatabaseName("IX_Lead_CreatedAt");

            builder.HasIndex(new[] { "Status", "Source", "PropertyType" })
                .HasDatabaseName("IX_Lead_StatusSourcePropertyType");

            builder.HasIndex(new[] { "Budget", "Status" })
                .HasDatabaseName("IX_Lead_BudgetStatus");

        }
    }
}
