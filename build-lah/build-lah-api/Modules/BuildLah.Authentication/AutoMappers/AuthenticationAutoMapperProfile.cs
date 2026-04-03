using AutoMapper;
using BuildLah.Authentication.Dtos;
using BuildLah.Subscription.Domains;
using BuildLah.Tenant.Domains;
using BuildLah.User.Domains;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Authentication.AutoMappers
{
    public class AuthenticationAutoMapperProfile : Profile
    {
        public AuthenticationAutoMapperProfile()
        {
            CreateMap<TenantUser, TenantLoginResponse>();
            CreateMap<DeviceRegisterRequest, TenantDevice>();
            CreateMap<PreSubscription, TenantRegisterResponse>();
        }
    }
}
