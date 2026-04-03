using AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.TenantLog.Mappings
{
    public class TenantLogMapProfile : Profile
    {
        public TenantLogMapProfile()
        {
            CreateMap<Models.CreateTenantLogRequest, Domains.TenantLog>()
                .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => DateTime.UtcNow));
        }
    }
}
