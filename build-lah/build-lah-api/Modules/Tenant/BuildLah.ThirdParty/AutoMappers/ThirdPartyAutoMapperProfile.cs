using AutoMapper;
using BuildLah.Inventory.Domains;
using BuildLah.Library.Helper;
using BuildLah.ThirdParty.Domains;
using BuildLah.ThirdParty.Dtos.CreateClient;
using BuildLah.ThirdParty.Dtos.CreateVendorSupplier;
using BuildLah.ThirdParty.Dtos.ExportVendorSupplier;
using BuildLah.ThirdParty.Dtos.GetVendorSupplierById;
using BuildLah.ThirdParty.Dtos.GetVendorSupplierList;
using BuildLah.ThirdParty.Dtos.UpdateClient;
using BuildLah.ThirdParty.Dtos.UpdateVendorSupplier;
using BuildLah.ThirdParty.Dtos.CreateCatalogue;
using BuildLah.ThirdParty.Dtos.GetCatalogueById;
using BuildLah.ThirdParty.Dtos.GetCatalogueList;
using BuildLah.ThirdParty.Dtos.UpdateCatalogue;
using BuildLah.ThirdParty.Dtos.CreateVendorFeedback;
using BuildLah.ThirdParty.Dtos.UpdateVendorFeedback;
using BuildLah.ThirdParty.Dtos.GetVendorFeedbackById;
using BuildLah.ThirdParty.Dtos.GetVendorFeedbackList;
using BuildLah.Attachment.Dtos;

namespace BuildLah.ThirdParty.AutoMappers
{
    public class ThirdPartyAutoMapperProfile : Profile
    {
        public ThirdPartyAutoMapperProfile()
        {
            // Client mappings
            CreateMap<CreateClientRequest, Client>()
                .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => DateTime.UtcNow));

            CreateMap<Client, CreateClientResponse>();

            CreateMap<UpdateClientRequest, Client>()
                .ForMember(dest => dest.ModifiedAt, opt => opt.MapFrom(src => DateTime.UtcNow));

            CreateMap<Client, UpdateClientResponse>();

            // VendorSupplier mappings
            CreateMap<CreateVendorSupplierRequest, VendorSupplier>()
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.PhoneNumber, opt => opt.MapFrom(src => PhoneNumberHelper.FormatPhoneNumber(src.PhoneNumber, src.CountryCode)))
                .ForMember(dest => dest.VendorSupplierCategories, opt => opt.Ignore())
                .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => DateTime.UtcNow));

            CreateMap<VendorSupplier, CreateVendorSupplierResponse>()
                .ForMember(dest => dest.Categories, opt => opt.MapFrom(src =>
                    src.VendorSupplierCategories.Select(vsc => vsc.Category).ToList()));

            CreateMap<UpdateVendorSupplierRequest, VendorSupplier>()
                .ForMember(dest => dest.PhoneNumber, opt => opt.MapFrom(src => PhoneNumberHelper.FormatPhoneNumber(src.PhoneNumber, src.CountryCode)))
                .ForMember(dest => dest.VendorSupplierCategories, opt => opt.Ignore())
                .ForMember(dest => dest.ModifiedAt, opt => opt.MapFrom(src => DateTime.UtcNow));

            CreateMap<VendorSupplier, UpdateVendorSupplierResponse>()
                .ForMember(dest => dest.Categories, opt => opt.MapFrom(src =>   
                    src.VendorSupplierCategories.Select(vsc => vsc.Category).ToList()));

            CreateMap<VendorSupplier, VendorSupplierListItem>()
                .ForMember(dest => dest.Categories, opt => opt.MapFrom(src =>
                    src.VendorSupplierCategories.Select(vsc => new VendorSupplierCategoryItem
                    {
                        Id = vsc.Category.Id,
                        Name = vsc.Category.Name
                    }).ToList()));

            CreateMap<Category, VendorSupplierCategoryItem>();

            CreateMap<VendorSupplier, GetVendorSupplierByIdResponse>()
                .ForMember(dest => dest.FullAddress, opt => opt.MapFrom(src =>
                    string.Join(", ", new[] { src.AddressLine1, src.AddressLine2, src.PostalCode, src.City, src.State, src.Country }
                        .Where(part => !string.IsNullOrWhiteSpace(part)))))
                .ForMember(dest => dest.Categories, opt => opt.MapFrom(src =>
                    src.VendorSupplierCategories.Select(vsc => vsc.Category).ToList()))
                .ForMember(dest => dest.LastUpdated, opt => opt.MapFrom(src =>
                    src.ModifiedAt.HasValue
                        ? $"Last updated on {src.ModifiedAt.Value:d MMM yyyy, h:mm tt}"
                        : $"Created on {src.CreatedAt:d MMM yyyy, h:mm tt}"));

            CreateMap<VendorSupplier, ExportVendorSupplierModel>()
                .ForMember(dest => dest.CategoryNames, opt => opt.MapFrom(src =>
                    src.VendorSupplierCategories != null && src.VendorSupplierCategories.Any()
                        ? string.Join(", ", src.VendorSupplierCategories.Select(vsc => vsc.Category.Name))
                        : string.Empty));

            // Catalogue mappings
            CreateMap<Catalogue, CreateCatalogueResponse>()
                .ForMember(dest => dest.Attachment, opt => opt.Ignore()); // Will be set manually in service

            CreateMap<Catalogue, GetCatalogueByIdResponse>()
                .ForMember(dest => dest.Attachment, opt => opt.Ignore()); // Will be set manually in service

            CreateMap<Catalogue, CatalogueListItem>()
                .ForMember(dest => dest.Attachment, opt => opt.Ignore());

            CreateMap<Catalogue, UpdateCatalogueResponse>()
                .ForMember(dest => dest.Attachment, opt => opt.Ignore()); // Will be set manually in service

            // VendorFeedback mappings
            CreateMap<VendorFeedback, CreateVendorFeedbackResponse>();

            CreateMap<VendorFeedback, UpdateVendorFeedbackResponse>();

            CreateMap<VendorFeedback, GetVendorFeedbackByIdResponse>();

            CreateMap<VendorFeedback, VendorFeedbackListItem>()
                .ForMember(dest => dest.AuthorName, opt => opt.MapFrom(src => src.Author.FullName))
                .ForMember(dest => dest.AuthorProfileImageUrl, opt => opt.Ignore());
        }

        private static string FormatFileSize(long bytes)
        {
            string[] sizes = { "B", "KB", "MB", "GB", "TB" };
            double len = bytes;
            int order = 0;
            while (len >= 1024 && order < sizes.Length - 1)
            {
                order++;
                len = len / 1024;
            }
            return $"{len:0.##} {sizes[order]}";
        }
    }
}
