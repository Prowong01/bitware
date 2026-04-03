using BuildLah.Commons;
using BuildLah.Tenant.Dtos;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace BuildLah.Tenant.Services
{
    public interface ICompanyBankDetailsService
    {
        Task<ServiceResponse<CompanyBankDetailsResponse>> CreateCompanyBankDetailsAsync(CreateCompanyBankDetailsRequest request);
        Task<ServiceResponse<CompanyBankDetailsResponse>> UpdateCompanyBankDetailsAsync(Guid id, UpdateCompanyBankDetailsRequest request);
        Task<ServiceResponse<bool>> DeleteCompanyBankDetailsAsync(Guid id);
        Task<ServiceResponse<List<CompanyBankDetailsListingResponse>>> GetCompanyBankDetailsListingAsync();
        Task<ServiceResponse<CompanyBankDetailsResponse>> GetCompanyBankDetailsByIdAsync(Guid id);
        Task<ServiceResponse<CompanyBankDetailsResponse>> MarkAsDefaultAsync(Guid id);
    }
}
