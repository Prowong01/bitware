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
    public class ItemUnitMap : IEntityTypeConfiguration<ItemUnit>
    {
        public void Configure(EntityTypeBuilder<ItemUnit> builder)
        {
            builder
                .ToTable(nameof(ItemUnit))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.UnitName)
                .IsRequired();

            builder
                .Property(e => e.isActive)
                .HasDefaultValue(true)
                .IsRequired();
        }
    }
}
