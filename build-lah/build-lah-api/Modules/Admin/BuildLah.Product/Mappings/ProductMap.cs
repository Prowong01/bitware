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
    internal class ProductMap : IEntityTypeConfiguration<Domains.Product>
    {
        public void Configure(EntityTypeBuilder<Domains.Product> builder)
        {
            builder
                .ToTable(nameof(Domains.Product))
                .HasKey(p => p.Id);

            builder
                .Property(e => e.Id)
                .ValueGeneratedOnAdd();
        }
    }
}
