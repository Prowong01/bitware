using BuildLah.Payment.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Payment.Mappings
{
    public class ThirdPartyPaymentMap : IEntityTypeConfiguration<ThirdPartyPayment>
    {
        public void Configure(EntityTypeBuilder<ThirdPartyPayment> builder)
        {
            builder
                .ToTable(nameof(ThirdPartyPayment))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();
        }
    }
}
