using BuildLah.Notification.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Notification.Mappings
{
    public class UserNotificationMap : IEntityTypeConfiguration<UserNotification>
    {
        public void Configure(EntityTypeBuilder<UserNotification> builder)
        {
            builder
                .ToTable(nameof(UserNotification))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.UserId)
                .IsRequired();

            builder
                .Property(e => e.Title)
                .IsRequired()
                .HasMaxLength(255);

            builder
                .Property(e => e.Message)
                .IsRequired()
                .HasMaxLength(1000);

            builder
                .Property(e => e.NotificationType)
                .IsRequired()
                .HasMaxLength(50);

            builder
                .Property(e => e.ReferenceType)
                .HasMaxLength(50);

            builder
                .Property(e => e.TriggeredByUserName)
                .HasMaxLength(255);

            builder
                .Property(e => e.TriggeredByUserProfilePictureUrl)
                .HasMaxLength(500);

            builder
                .Property(e => e.IsRead)
                .IsRequired()
                .HasDefaultValue(false);

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            // Create indexes for efficient querying
            builder
                .HasIndex(un => un.UserId)
                .HasDatabaseName("IX_UserNotification_UserId");

            builder
                .HasIndex(un => new { un.UserId, un.IsRead })
                .HasDatabaseName("IX_UserNotification_UserId_IsRead");

            builder
                .HasIndex(un => new { un.UserId, un.CreatedAt })
                .HasDatabaseName("IX_UserNotification_UserId_CreatedAt");

            builder
                .HasIndex(un => un.ReferenceId)
                .HasDatabaseName("IX_UserNotification_ReferenceId");
        }
    }
}
