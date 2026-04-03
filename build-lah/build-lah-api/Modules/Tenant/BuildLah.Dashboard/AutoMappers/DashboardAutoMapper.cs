using AutoMapper;
using BuildLah.Dashboard.Domains;
using BuildLah.Dashboard.Models;
using BuildLah.Notification.Domains;

namespace BuildLah.Dashboard.AutoMappers
{
    public class DashboardAutoMapper : Profile
    {
        public DashboardAutoMapper()
        {
            // PersonalTask mappings
            CreateMap<PersonalTask, PersonalTaskResponse>();
            CreateMap<CreatePersonalTaskRequest, PersonalTask>();

            // PersonalNote mappings
            CreateMap<PersonalNote, PersonalNoteResponse>();
            CreateMap<CreatePersonalNoteRequest, PersonalNote>();

            // UserNotification mappings
            CreateMap<UserNotification, UserNotificationResponse>();
            CreateMap<CreateNotificationRequest, UserNotification>();
        }
    }
}
