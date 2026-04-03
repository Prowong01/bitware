using AutoMapper;
using BuildLah.Library.Extensions;
using BuildLah.Project.Domains;
using BuildLah.Project.Dtos;
using BuildLah.Project.Models;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;

namespace BuildLah.Project.AutoMappers
{
    public class ProjectAutoMapperProfile : Profile
    {
        public ProjectAutoMapperProfile()
        {
            // PaymentTermStage mappings
            CreateMap<PaymentTermStageRequest, PaymentTermStage>();
            CreateMap<PaymentTermStage, PaymentTermStageResponse>();
            CreateMap<ProjectPaymentTermStage, PaymentTermStageResponse>();

            // PaymentTerm mappings
            CreateMap<CreatePaymentTermRequest, PaymentTerm>()
                .ForMember(dest => dest.Stages, opt => opt.MapFrom(src => src.Stages));

            CreateMap<UpdatePaymentTermRequest, PaymentTerm>()
                .ForMember(dest => dest.Stages, opt => opt.Ignore()); // Will be handled in service

            CreateMap<PaymentTerm, PaymentTermResponse>()
                .ForMember(dest => dest.StageCount, opt => opt.MapFrom(src => src.Stages.Count))
                .ForMember(dest => dest.Stages, opt => opt.MapFrom(src => src.Stages.OrderBy(s => s.StageNumber)));

            // ClientInvoice mappings
            CreateMap<ClientInvoice, ClientInvoiceResponse>()
                .ForMember(dest => dest.ProjectName, opt => opt.Ignore()) // Set in service
                .ForMember(dest => dest.ProjectTitle, opt => opt.Ignore()) // Set in service
                .ForMember(dest => dest.ClientName, opt => opt.Ignore()) // Set in service
                .ForMember(dest => dest.QuotationId, opt => opt.Ignore()) // Set in service
                .ForMember(dest => dest.QuotationNumber, opt => opt.Ignore()) // Set in service
                .ForMember(dest => dest.PaymentTermStage, opt => opt.MapFrom(src => src.ProjectPaymentTermStage));

            CreateMap<UpdateClientInvoiceRequest, ClientInvoice>()
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.ProjectId, opt => opt.Ignore())
                .ForMember(dest => dest.ProjectPaymentTermStageId, opt => opt.Ignore())
                .ForMember(dest => dest.InvoiceNumber, opt => opt.Ignore())
                .ForMember(dest => dest.Status, opt => opt.Ignore())
                .ForMember(dest => dest.IssuedDate, opt => opt.Ignore())
                .ForMember(dest => dest.AmountInvoiced, opt => opt.Ignore())
                .ForMember(dest => dest.AmountReceived, opt => opt.Ignore())
                .ForMember(dest => dest.OutstandingAmount, opt => opt.Ignore())
                .ForMember(dest => dest.CreatedAt, opt => opt.Ignore())
                .ForMember(dest => dest.ModifiedAt, opt => opt.Ignore())
                .ForMember(dest => dest.IsDeleted, opt => opt.Ignore())
                .ForMember(dest => dest.DeletedAt, opt => opt.Ignore());

            // ClientPayment mappings
            CreateMap<ClientPayment, ClientPaymentResponse>()
                .ForMember(dest => dest.InvoiceNumber, opt => opt.Ignore()) // Set in service if needed
                .ForMember(dest => dest.ReceiptAttachment, opt => opt.MapFrom(src => src.ReceiptAttachment));

            // VendorInvoice mappings
            CreateMap<VendorInvoice, VendorInvoiceResponse>()
                .ForMember(dest => dest.ProjectCode, opt => opt.Ignore()) // Set in service
                .ForMember(dest => dest.ProjectName, opt => opt.Ignore()) // Set in service
                .ForMember(dest => dest.VendorName, opt => opt.Ignore()) // Set in service
                .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Category != null ? src.Category.Name : null))
                .ForMember(dest => dest.Rows, opt => opt.MapFrom(src => src.Rows))
                .ForMember(dest => dest.InvoiceAttachment, opt => opt.MapFrom(src => src.Attachment));

            CreateMap<VendorInvoiceRow, VendorInvoiceRowResponse>();

            CreateMap<CreateVendorInvoiceRequest, VendorInvoice>();
            CreateMap<UpdateVendorInvoiceRequest, VendorInvoice>();

            // VendorPayment mappings
            CreateMap<VendorPayment, VendorPaymentResponse>()
                .ForMember(dest => dest.InvoiceNumber, opt => opt.Ignore()); // Set in service

            CreateMap<CreateVendorPaymentRequest, VendorPayment>();
            CreateMap<UpdateVendorPaymentRequest, VendorPayment>();

            // ProjectPaymentTimeline mappings
            CreateMap<AddProjectPaymentTimelineModel, ProjectPaymentTimeline>();
            CreateMap<ProjectPaymentTimeline, ProjectPaymentTimelineResponse>()
                .ForMember(dest => dest.StageNumber, opt => opt.MapFrom(src => src.ProjectPaymentTermStage.StageNumber))
                .ForMember(dest => dest.StageMilestone, opt => opt.MapFrom(src => src.ProjectPaymentTermStage.Milestone))
                .ForMember(dest => dest.StagePercentage, opt => opt.MapFrom(src => src.ProjectPaymentTermStage.Percentage));
        }

    }
}
