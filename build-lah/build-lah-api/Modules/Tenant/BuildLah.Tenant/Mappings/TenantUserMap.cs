using BuildLah.Tenant.Domains;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Tenant.Mappings
{
    public static class TenantUserMap
    {
        public static void CreateIdentityEntityConfiguration(ModelBuilder builder)
        {
            builder.Entity<TenantUser>(b =>
            {
                b.ToTable(nameof(TenantUser));
                b.Ignore(o => o.Password);

                b.HasIndex(o => o.IsDeleted);
                b.HasIndex(o => o.CreatedAt);

                b.Property(o => o.Id)
                .HasMaxLength(36)
                .ValueGeneratedOnAdd();

                b
                .Property(o => o.FullName)
                .IsUnicode()
                .HasMaxLength(256);

                b
                .Property(o => o.IdentityNo)
                .IsUnicode()
                .HasMaxLength(25);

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

                // Each User can have many entries in the UserRole join table
                b.HasMany(e => e.UserRoles)
                    .WithOne(e => e.User)
                    .HasForeignKey(ur => ur.UserId)
                    .IsRequired();
            });

            builder.Entity<TenantRole>(b =>
            {
                b.ToTable(nameof(TenantRole));
                b.Property(o => o.Id)
                   .HasMaxLength(36)
                   .ValueGeneratedOnAdd();

                b.Property(o => o.IsDeleted)
                  .HasDefaultValue(0)
                  .IsRequired()
                  .HasColumnType("bit");

                b.HasIndex(o => o.IsDeleted);
                // Each Role can have many entries in the UserRole join table
                b.HasMany(e => e.UserRoles)
                    .WithOne(e => e.Role)
                    .HasForeignKey(ur => ur.RoleId)
                    .IsRequired();
            });

            builder.Entity<TenantUserRole>(b =>
            {
                b.ToTable(nameof(TenantUserRole));
            });
        }
    }
}
