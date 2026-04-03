using AutoMapper;
using BuildLah.Inventory.Dtos;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Inventory.AutoMappers
{
    public class ItemUnitAutoMapperProfile: Profile
    {
        public ItemUnitAutoMapperProfile()
        {
            CreateMap<Domains.ItemUnit, GetItemUnitsResponse>();
        }
    }
}
