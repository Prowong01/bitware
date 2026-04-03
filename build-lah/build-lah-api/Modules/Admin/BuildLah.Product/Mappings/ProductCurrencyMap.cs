using BuildLah.Product.Domains;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Product.Mappings
{
    public class ProductCurrencyMap : IEntityTypeConfiguration<ProductCurrency>
    {
        public void Configure(EntityTypeBuilder<ProductCurrency> builder)
        {
            builder
                .ToTable(nameof(ProductCurrency))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();

            builder
                .Property(e => e.AdminPrice)
                .HasColumnType("decimal(8,2)");

            builder
                .Property(e => e.UserPrice)
                .HasColumnType("decimal(8,2)");
        }
    }
}
