using AutoMapper;
using BuildLah.Inventory.Domains;
using BuildLah.Inventory.Dtos;
using BuildLah.Inventory.Models;

public class ItemAutoMapperProfile : Profile
{
    public ItemAutoMapperProfile()
    {
        CreateMap<CreateItemRequest, Item>()
            .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(_ => DateTime.Now));

        CreateMap<Item, GetItemsResponse>()
            .ForMember(dest => dest.Unit, opt => opt.MapFrom(src => src.Unit.ToString()))
            .ForMember(dest => dest.PricePerUnit, opt => opt.MapFrom(src => src.PricePerUnit.ToString("F2")));

        CreateMap<Item, GetItemResponse>();

        CreateMap<UpdateItemRequest, Item>()
            .ForMember(dest => dest.ModifiedAt, opt => opt.MapFrom(_ => DateTime.Now));

        CreateMap<Item, ExportItemModel>()
            .ForMember(dest => dest.Unit, opt => opt.MapFrom(src => src.Unit.ToString()));
    }
}
