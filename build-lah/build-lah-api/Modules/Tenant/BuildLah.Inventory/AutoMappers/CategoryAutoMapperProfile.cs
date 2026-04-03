using AutoMapper;
using BuildLah.Inventory.Domains;
using BuildLah.Inventory.Dtos;
using BuildLah.Inventory.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Inventory.AutoMappers
{
    public class CategoryAutoMapperProfile : Profile
    {
        public CategoryAutoMapperProfile() { 
            CreateMap<CreateCategoryRequest, Category>()
                .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(_ => DateTime.Now));
            CreateMap<Category, GetCategoryResponse>();
            CreateMap<Category, GetCategoriesResponse>();
            CreateMap<UpdateCategoryRequest, Category>()
                .ForMember(dest => dest.ModifiedAt, opt => opt.MapFrom(_ => DateTime.Now));
            CreateMap<Category, ExportCategoryModel>();
        }
    }
}
