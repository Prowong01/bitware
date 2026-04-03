using AutoMapper;
using BuildLah.Inventory.Models;
using BuildLah.Project.Domains;
using BuildLah.Project.Models;
using DocumentFormat.OpenXml.Spreadsheet;

namespace BuildLah.Project.AutoMappers
{
    public class ProjectProfile : Profile
    {
        public ProjectProfile()
        {
            CreateMap<Domains.ProjectQuotation, QuotationListingResponse>()
                .ForMember(dest => dest.PropertyName, opt => opt.Ignore())
                .ForMember(dest => dest.LeadId, opt => opt.Ignore());

            CreateMap<Domains.ProjectQuotation, ExportQuotationsModel>()
                .ForMember(dest => dest.PropertyName, opt => opt.Ignore())
                .ForMember(dest => dest.Location, opt => opt.Ignore())
                .ForMember(dest => dest.Status, opt => opt.MapFrom(src => src.Status.ToString()));

            CreateMap<ProjectQuotation, QuotationDetailResponse>()
                .ForMember(dest => dest.Rows, opt => opt.MapFrom(src => src.Rows))
                .ForMember(dest => dest.DiscountAmount, opt => opt.MapFrom(src => src.DiscountAmount ?? 0))
                .ForMember(dest => dest.DiscountPercentage, opt => opt.MapFrom(src => src.DiscountPercentage ?? 0))
                .ForMember(dest => dest.TotalAmount, opt => opt.MapFrom(src => src.TotalAmount ?? 0))
                .ForMember(dest => dest.Remarks, opt => opt.MapFrom(src => src.Remarks ?? ""))
                .ForMember(dest => dest.DeliveryOrderRemarks, opt => opt.MapFrom(src => src.DeliveryOrderRemarks ?? ""));

            CreateMap<ProjectRow, QuotationRowResponse>()
                .ForMember(dest => dest.ItemName, opt => opt.MapFrom(src => src.ItemName ?? String.Empty))
                .ForMember(dest => dest.Description, opt => opt.MapFrom(src => src.Description ?? String.Empty));

            CreateMap<AddQuotationTemplateModel, QuotationDetailResponse>()
                .ForMember(dest => dest.Status, opt => opt.MapFrom(src => QuotationStatus.Draft))
                .ForMember(dest => dest.Rows, opt => opt.MapFrom(src => src.Rows));

            CreateMap<QuotationRow, QuotationRowResponse>()
                .ForMember(dest => dest.CategoryId, opt => opt.MapFrom(src => src.CategoryId != null ? Guid.Parse(src.CategoryId) : (Guid?)null))
                .ForMember(dest => dest.ItemId, opt => opt.MapFrom(src => src.ItemId != null ? Guid.Parse(src.ItemId) : (Guid?)null))
                .ForMember(dest => dest.ParentRowId, opt => opt.MapFrom(src => src.ParentRowId != null ? Guid.Parse(src.ParentRowId) : (Guid?)null))
                .ForMember(dest => dest.Unit, opt => opt.MapFrom(src => src.Unit));

            CreateMap<Domains.Project, ProjectListingResponse>()
                .ForMember(dest => dest.ProjectCloseDate, opt => opt.MapFrom(src => src.StartedAt))
                .ForMember(dest => dest.CanCreateInvoice, opt => opt.Ignore())
                .ForMember(dest => dest.ProjectStatus, opt => opt.MapFrom(src => src.Status));

            CreateMap<Domains.Project, ProjectDetailResponse>()
                .ForMember(dest => dest.TotalContractValue, opt => opt.MapFrom(src => src.Amount))
                .ForMember(dest => dest.Address, opt => opt.Ignore())
                .ForMember(dest => dest.LeadId, opt => opt.Ignore())
                .ForMember(dest => dest.DesignShortcuts, opt => opt.Ignore())
                .ForMember(dest => dest.Handlers, opt => opt.Ignore())
                .ForMember(dest => dest.CanCreateInvoice, opt => opt.Ignore())
                .ForMember(dest => dest.CanAddHandoverForm, opt => opt.Ignore())
                .ForMember(dest => dest.CanAddWarrantyForm, opt => opt.Ignore())
                .ForMember(dest => dest.CanAddDefectChecklistForm, opt => opt.Ignore())
                .ForMember(dest => dest.CanAddSiteUpdateForm, opt => opt.Ignore());

            CreateMap<AddProjectTimelineModel, ProjectTimeline>()
                .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => DateTime.UtcNow));

            CreateMap<ProjectTimeline, ProjectTimelineResponse>();

            CreateMap<UpsertDefectChecklistFormRequest, DefectChecklistForm>()
                .ForMember(dest => dest.Checklist, opt => opt.Ignore())
                .ForMember(dest => dest.CreatedAt, opt => opt.Ignore())
                .ForMember(dest => dest.CreatedBy, opt => opt.Ignore());
        }
    }
}