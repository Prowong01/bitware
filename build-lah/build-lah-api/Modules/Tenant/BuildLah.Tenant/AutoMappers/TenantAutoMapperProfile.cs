using AutoMapper;
using BuildLah.Tenant.Dtos;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Tenant.AutoMappers
{
    public class TenantAutoMapperProfile : Profile
    {
        public TenantAutoMapperProfile()
        {
            CreateMap<Domains.TenantUser, UserProfileResponse>();
            CreateMap<Domains.TenantUser, UserDropdownResponse>();
            CreateMap<Domains.TenantUser, SearchUsersResponse>();
            CreateMap<Domains.CompanyBankDetails, CompanyBankDetailsResponse>();
            CreateMap<Domains.CompanyBankDetails, CompanyBankDetailsListingResponse>();
        }
    }
}
