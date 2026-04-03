using BuildLah.Commons;
using BuildLah.Tenant.Dtos;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Tenant.Services
{
    public interface ITenantService
    {
        Task<ServiceResponse<UserProfileResponse>> GetUserProfileByIdAsync(string userId);
        Task<ServiceResponse<UserProfileResponse>> UpdateUserProfileAsync(string userId, UpdateUserProfileRequest request);
        Task<ServiceResponse<UserDropdownResponse[]>> GetAllUsersAsync();
        Task<ServiceResponse<List<SearchUsersResponse>>> SearchUsersAsync(SearchUsersRequest request);

        // Company Profile methods
        Task<ServiceResponse<CompanyProfileResponse>> GetCompanyProfileAsync();
        Task<ServiceResponse<CompanyProfileResponse>> UpdateCompanyProfileAsync(UpdateCompanyProfileRequest request);
    }
}
