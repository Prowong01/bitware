using BuildLah.User.Domains;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.User.Mappings
{
    public class UserMap
    {
        public static void CreateIdentityEntityConfiguration(ModelBuilder builder)
        {
            builder.Entity<Domains.User>(b =>
            {
                b.ToTable(nameof(Domains.User));
                b.Ignore(o => o.Password);

                b.HasIndex(o => o.IsDeleted);
                b.HasIndex(o => o.CreatedAt);

                b.Property(o => o.Id)
                .ValueGeneratedOnAdd();

                b
                .Property(o => o.FullName)
                .IsUnicode()
                .HasMaxLength(256);

                b
               .Property(o => o.PhoneNumber)
               .IsUnicode()
               .HasMaxLength(15);

                b
               .Property(o => o.PasswordHash)
               .IsUnicode()
               .HasMaxLength(250);

                b
                .Property(o => o.SecurityStamp)
                .IsUnicode()
                .HasMaxLength(50);

                b
                .Property(o => o.ConcurrencyStamp)
                .IsUnicode()
                .HasMaxLength(50);

                b
               .Property(o => o.IsDeleted)
               .HasDefaultValue(0)
               .IsRequired()
               .HasColumnType("bit");

                b
                .Property(o => o.CreatedAt)
                .HasColumnType("datetime2(7)");
                b
                .Property(o => o.ModifiedAt)
                .HasColumnType("datetime2(7)");
                b
                .Property(o => o.DeletedAt)
                .HasColumnType("datetime2(7)");
            });
        }
    }
}
