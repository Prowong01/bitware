using BuildLah.Dashboard.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Dashboard.Mappings
{
    public class PersonalTaskMap : IEntityTypeConfiguration<PersonalTask>
    {
        public void Configure(EntityTypeBuilder<PersonalTask> builder)
        {
            builder
                .ToTable(nameof(PersonalTask))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.UserId)
                .IsRequired();

            builder
                .Property(e => e.TaskName)
                .IsRequired()
                .HasMaxLength(500);

            builder
                .Property(e => e.IsDone)
                .IsRequired()
                .HasDefaultValue(false);

            builder
                .Property(e => e.DisplayOrder)
                .IsRequired()
                .HasDefaultValue(0);

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            // Create indexes for efficient querying
            builder
                .HasIndex(pt => pt.UserId)
                .HasDatabaseName("IX_PersonalTask_UserId");

            builder
                .HasIndex(pt => new { pt.UserId, pt.DisplayOrder })
                .HasDatabaseName("IX_PersonalTask_UserId_DisplayOrder");

            builder
                .HasIndex(pt => pt.CreatedAt)
                .HasDatabaseName("IX_PersonalTask_CreatedAt");
        }
    }
}
