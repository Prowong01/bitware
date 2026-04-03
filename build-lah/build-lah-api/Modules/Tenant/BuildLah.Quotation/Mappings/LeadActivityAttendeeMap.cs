using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Lead.Mappings
{
    public class LeadActivityAttendeeMap : IEntityTypeConfiguration<Domains.LeadActivityAttendee>
    {
        public void Configure(EntityTypeBuilder<Domains.LeadActivityAttendee> builder)
        {
            builder
                .ToTable(nameof(Domains.LeadActivityAttendee))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            // Relationship with LeadActivity
            builder
                .HasOne(e => e.LeadActivity)
                .WithMany(la => la.Attendees)
                .HasForeignKey(e => e.LeadActivityId)
                .OnDelete(DeleteBehavior.Cascade);

            // Relationship with TenantUser (Attendee)
            builder
                .HasOne(e => e.Attendee)
                .WithMany()
                .HasForeignKey(e => e.AttendeeId)
                .OnDelete(DeleteBehavior.Restrict);

            // Composite index to prevent duplicate attendees on the same activity
            builder
                .HasIndex(e => new { e.LeadActivityId, e.AttendeeId })
                .IsUnique()
                .HasDatabaseName("IX_LeadActivityAttendee_ActivityIdAttendeeId");

            // Performance indexes
            builder.HasIndex(e => e.LeadActivityId)
                .HasDatabaseName("IX_LeadActivityAttendee_LeadActivityId");

            builder.HasIndex(e => e.AttendeeId)
                .HasDatabaseName("IX_LeadActivityAttendee_AttendeeId");
        }
    }
}
