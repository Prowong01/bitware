using AutoMapper;
using BuildLah.Lead.Domains;
using BuildLah.Lead.Models;
using BuildLah.Lead.Services;
using BuildLah.Attachment.Dtos;
using System.ComponentModel.DataAnnotations;
using System.Reflection;

namespace BuildLah.Lead.AutoMappers
{
    public class LeadAutoMapperProfile : Profile
    {
        public LeadAutoMapperProfile()
        {
            // Lead mappings for Create (ignore navigation properties and entity framework fields)
            CreateMap<CreateLeadRequest, Domains.Lead>()
                .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => DateTime.UtcNow));
            

            // Lead mappings for Update (ignore navigation properties and entity framework fields)
            CreateMap<UpdateLeadRequest, Domains.Lead>()
                .ForMember(dest => dest.ModifiedAt, opt => opt.MapFrom(src => DateTime.UtcNow));

            // Simple response mappings
            CreateMap<Domains.Lead, CreateLeadResponse>()
                .ForMember(dest => dest.PropertyName, opt => opt.MapFrom(src => src.Property.PropertyName))
                .ForMember(dest => dest.HandlerName, opt => opt.MapFrom(src => src.Handler.FullName))
                .ForMember(dest => dest.ClientName, opt => opt.MapFrom(src => src.Client.Name));

            CreateMap<Domains.Lead, GetLeadsResponse>()
                .ForMember(dest => dest.SourceDisplayName, opt => opt.MapFrom(src => GetDisplayName(src.Source)))
                .ForMember(dest => dest.PropertyTypeDisplayName, opt => opt.MapFrom(src => GetDisplayName(src.PropertyType)))
                .ForMember(dest => dest.StatusDisplayName, opt => opt.MapFrom(src => GetDisplayName(src.Status)))
                .ForMember(dest => dest.PropertyName, opt => opt.MapFrom(src => src.Property.PropertyName))
                .ForMember(dest => dest.HandlerName, opt => opt.MapFrom(src => src.Handler.FullName))
                .ForMember(dest => dest.ClientName, opt => opt.MapFrom(src => src.Client.Name));

            // Detailed response mapping - attachment counts will be populated by service layer
            CreateMap<Domains.Lead, GetLeadResponse>()
                .ForMember(dest => dest.SourceDisplayName, opt => opt.MapFrom(src => GetDisplayName(src.Source)))
                .ForMember(dest => dest.PropertyTypeDisplayName, opt => opt.MapFrom(src => GetDisplayName(src.PropertyType)))
                .ForMember(dest => dest.StatusDisplayName, opt => opt.MapFrom(src => GetDisplayName(src.Status)))
                .ForMember(dest => dest.ActivitiesCount, opt => opt.MapFrom(src => src.Activities.Count));

            CreateMap<Domains.Lead, ExportLeadModel>()
                .ForMember(dest => dest.SourceDisplayName, opt => opt.MapFrom(src => GetDisplayName(src.Source)))
                .ForMember(dest => dest.PropertyTypeDisplayName, opt => opt.MapFrom(src => GetDisplayName(src.PropertyType)))
                .ForMember(dest => dest.StatusDisplayName, opt => opt.MapFrom(src => GetDisplayName(src.Status)))
                .ForMember(dest => dest.PropertyName, opt => opt.MapFrom(src => src.Property.PropertyName))
                .ForMember(dest => dest.HandlerName, opt => opt.MapFrom(src => src.Handler.FullName))
                .ForMember(dest => dest.ClientName, opt => opt.MapFrom(src => src.Client.Name));

            // Property mappings
            CreateMap<CreatePropertyRequest, Property>()
                .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => DateTime.UtcNow));

            CreateMap<UpdatePropertyRequest, Property>()
                .ForMember(dest => dest.ModifiedAt, opt => opt.MapFrom(src => DateTime.UtcNow));
                

            CreateMap<Property, GetPropertyResponse>();

            // Related entity mappings (simplified - AutoMapper can handle matching property names)
            CreateMap<BuildLah.Tenant.Domains.TenantUser, GetHandlerResponse>();
            CreateMap<BuildLah.ThirdParty.Domains.Client, GetClientResponse>();
            
            // LeadActivity mappings
            CreateMap<LeadActivity, GetLeadActivitiesResponse>()
                .ForMember(dest => dest.Date, opt => opt.MapFrom(src => src.FollowUpDate))
                .ForMember(dest => dest.Attendees, opt => opt.MapFrom(src => src.Attendees.Select(a => new AttendeeResponse
                {
                    Id = a.AttendeeId,
                    FullName = a.Attendee.FullName
                }).ToList()));

            CreateMap<CreateLeadActivityRequest, LeadActivity>()
                .ForMember(dest => dest.FollowUpDate, opt => opt.MapFrom(src => src.ActivityDate))
                .ForMember(dest => dest.FollowUpTime, opt => opt.MapFrom(src => src.ActivityTime))
                .ForMember(dest => dest.Notes, opt => opt.MapFrom(src => src.ActivitySummaryLog))
                .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => DateTime.UtcNow))
                .ForMember(dest => dest.Attendees, opt => opt.Ignore()); // Handled in service layer

            CreateMap<LeadActivity, CreateLeadActivityResponse>()
                .ForMember(dest => dest.ActivityDate, opt => opt.MapFrom(src => src.FollowUpDate))
                .ForMember(dest => dest.ActivityTime, opt => opt.MapFrom(src => src.FollowUpTime))
                .ForMember(dest => dest.ActivitySummaryLog, opt => opt.MapFrom(src => src.Notes))
                .ForMember(dest => dest.AttendeeIds, opt => opt.MapFrom(src => src.Attendees.Select(a => a.AttendeeId).ToList()));

            CreateMap<LeadActivity, GetLeadActivityResponse>()
                .ForMember(dest => dest.Attendees, opt => opt.MapFrom(src => src.Attendees.Select(a => new AttendeeResponse
                {
                    Id = a.AttendeeId,
                    FullName = a.Attendee.FullName
                }).ToList()));

            CreateMap<UpdateLeadActivityRequest, LeadActivity>()
                .ForMember(dest => dest.Attendees, opt => opt.Ignore()); // Handled in service layer

            CreateMap<LeadActivity, UpdateLeadActivityResponse>()
                .ForMember(dest => dest.AttendeeIds, opt => opt.MapFrom(src => src.Attendees.Select(a => a.AttendeeId).ToList()));

            // Attachment mapping with filename fallback
            CreateMap<BuildLah.Attachment.Domains.Attachment, AttachmentResponse>()
                .ForMember(dest => dest.FileName, opt => opt.MapFrom(src => src.OriginalFileName ?? src.FileName));
        }

        private string GetDisplayName(Enum enumValue)
        {
            var displayAttribute = enumValue.GetType()
                .GetMember(enumValue.ToString())
                .FirstOrDefault()?
                .GetCustomAttribute<DisplayAttribute>();

            return displayAttribute?.Name ?? enumValue.ToString();
        }
    }
}