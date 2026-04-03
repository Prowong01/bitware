using BuildLah.Subscription.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Subscription.Mappings
{
    public class PreSubscriptionMap : IEntityTypeConfiguration<PreSubscription>
    {
        public void Configure(EntityTypeBuilder<PreSubscription> builder)
        {
            builder
                .ToTable(nameof(PreSubscription))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .HasIndex(e => e.TenantId)
                .IsUnique();
        }
    }
}