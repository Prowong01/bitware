using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Payment.Mappings
{
    public class PaymentMap : IEntityTypeConfiguration<Domains.Payment>
    {
        public void Configure(EntityTypeBuilder<Domains.Payment> builder)
        {
            builder
                .ToTable(nameof(Domains.Payment))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();
        }
    }
}
