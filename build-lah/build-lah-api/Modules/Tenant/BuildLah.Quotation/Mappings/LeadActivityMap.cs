using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Lead.Mappings
{
    public class LeadActivityMap : IEntityTypeConfiguration<Domains.LeadActivity>
    {
        public void Configure(EntityTypeBuilder<Domains.LeadActivity> builder)
        {
            builder
                .ToTable(nameof(Domains.LeadActivity))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.ActivityName)
                .IsRequired()
                .HasMaxLength(256);

            builder
                .Property(e => e.ActivityLocation)
                .HasMaxLength(256);

            builder
                .Property(e => e.Notes)
                .HasMaxLength(2000);

            // Relationships
            builder
                .HasOne(e => e.Lead)
                .WithMany(l => l.Activities)
                .HasForeignKey(e => e.LeadId)
                .OnDelete(DeleteBehavior.ClientCascade);

            // Performance optimizations - Add indexes for common queries
            builder.HasIndex(e => e.LeadId)
                .HasDatabaseName("IX_LeadActivity_LeadId");

            builder.HasIndex(e => e.ActivityName)
                .HasDatabaseName("IX_LeadActivity_ActivityName");

            builder.HasIndex(e => e.Status)
                .HasDatabaseName("IX_LeadActivity_Status");

            builder.HasIndex(e => e.FollowUpDate)
                .HasDatabaseName("IX_LeadActivity_FollowUpDate");

            builder.HasIndex(e => e.CreatedAt)
                .HasDatabaseName("IX_LeadActivity_CreatedAt");

            builder.HasIndex(new[] { "LeadId", "FollowUpDate" })
                .HasDatabaseName("IX_LeadActivity_LeadIdFollowUpDate");

        }
    }
}