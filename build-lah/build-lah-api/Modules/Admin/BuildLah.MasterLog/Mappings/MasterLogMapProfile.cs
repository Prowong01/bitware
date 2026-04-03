using AutoMapper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.MasterLog.Mappings
{
    public class MasterLogMapProfile : Profile
    {
        public MasterLogMapProfile()
        {
            CreateMap<Models.CreateMasterLogRequest, Domains.MasterLog>()
                .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => DateTime.UtcNow));
        }
    }
}
