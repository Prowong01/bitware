using BuildLah.Dashboard.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BuildLah.Dashboard.Mappings
{
    public class PersonalNoteMap : IEntityTypeConfiguration<PersonalNote>
    {
        public void Configure(EntityTypeBuilder<PersonalNote> builder)
        {
            builder
                .ToTable(nameof(PersonalNote))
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
                .Property(e => e.Content)
                .IsRequired();

            builder
                .Property(e => e.CreatedAt)
                .IsRequired();

            // Create indexes for efficient querying
            builder
                .HasIndex(pn => pn.UserId)
                .HasDatabaseName("IX_PersonalNote_UserId");

            builder
                .HasIndex(pn => pn.CreatedAt)
                .HasDatabaseName("IX_PersonalNote_CreatedAt");
        }
    }
}
