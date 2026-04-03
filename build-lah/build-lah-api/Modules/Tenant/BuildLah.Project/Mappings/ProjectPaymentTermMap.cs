using BuildLah.Project.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Project.Mappings
{
    public class ProjectPaymentTermMap : IEntityTypeConfiguration<ProjectPaymentTerm>
    {
        public void Configure(EntityTypeBuilder<ProjectPaymentTerm> builder)
        {
            builder
                .ToTable(nameof(ProjectPaymentTerm))
                .HasKey(ppt => ppt.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.ProjectId)
                .IsRequired();

            builder
                .Property(e => e.Name)
                .HasMaxLength(200)
                .IsRequired();

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            // Configure relationship with Project
            builder
                .HasOne(ppt => ppt.Project)
                .WithOne(p => p.ProjectPaymentTerm)
                .HasForeignKey<ProjectPaymentTerm>(ppt => ppt.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            // Indexes
            builder.HasIndex(e => e.ProjectId)
                .IsUnique()
                .HasDatabaseName("IX_ProjectPaymentTerm_ProjectId");
        }
    }
}
