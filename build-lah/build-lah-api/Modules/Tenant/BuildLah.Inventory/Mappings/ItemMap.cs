using BuildLah.Inventory.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Inventory.Mappings
{
    public class ItemMap : IEntityTypeConfiguration<Domains.Item>
    {
        public void Configure(EntityTypeBuilder<Domains.Item> builder)
        {
            builder
                .ToTable(nameof(Domains.Item))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();
        }
    }
}
