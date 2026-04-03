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
    public class SubscriptionMap : IEntityTypeConfiguration<Domains.Subscription>
    {
        public void Configure(EntityTypeBuilder<Domains.Subscription> builder)
        {
            builder
                .ToTable(nameof(Domains.Subscription))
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
