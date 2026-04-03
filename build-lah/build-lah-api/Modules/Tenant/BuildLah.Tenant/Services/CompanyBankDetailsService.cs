using AutoMapper;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Data.Core;
using BuildLah.Library.Core;
using BuildLah.Tenant.Domains;
using BuildLah.Tenant.Dtos;
using BuildLah.Tenant.Dtos.Validators;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace BuildLah.Tenant.Services
{
    public class CompanyBankDetailsService : ICompanyBankDetailsService
    {
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IMapper _mapper;
        private readonly IErrorMessages _errorMessages;

        public CompanyBankDetailsService(
            ITenantUnitOfWork tenantUow,
            IMapper mapper,
            IErrorMessages errorMessages)
        {
            _tenantUow = tenantUow;
            _mapper = mapper;
            _errorMessages = errorMessages;
        }

        public async Task<ServiceResponse<CompanyBankDetailsResponse>> CreateCompanyBankDetailsAsync(CreateCompanyBankDetailsRequest request)
        {
            var serviceResponse = new ServiceResponse<CompanyBankDetailsResponse>();

            // Validate request
            var validationResult = await new CreateCompanyBankDetailsRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                // Check if this is the first bank details, if so, make it default
                var existingBankDetails = await _tenantUow.GetRepository<CompanyBankDetails>()
                    .Table(true)
                    .AnyAsync();

                var bankDetails = new CompanyBankDetails
                {
                    BankName = request.BankName,
                    AccountName = request.AccountName,
                    AccountNumber = request.AccountNumber,
                    IsDefault = !existingBankDetails, // First one is default
                    CreatedAt = DateTime.UtcNow
                };

                await _tenantUow.GetRepository<CompanyBankDetails>().InsertAsync(bankDetails);

                var response = _mapper.Map<CompanyBankDetailsResponse>(bankDetails);
                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<CompanyBankDetailsResponse>> UpdateCompanyBankDetailsAsync(Guid id, UpdateCompanyBankDetailsRequest request)
        {
            var serviceResponse = new ServiceResponse<CompanyBankDetailsResponse>();

            // Validate request
            var validationResult = await new UpdateCompanyBankDetailsRequestValidator().ValidateAsync(request);
            if (validationResult.Errors.Any())
            {
                serviceResponse.AddError(_errorMessages.BadRequest(validationResult.Errors.FirstOrDefault().ErrorMessage));
                return serviceResponse;
            }

            try
            {
                var bankDetails = await _tenantUow.GetRepository<CompanyBankDetails>()
                    .Table(false)
                    .FirstOrDefaultAsync(b => b.Id == id);

                if (bankDetails == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_COMPANY_BANK_DETAILS_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                bankDetails.BankName = request.BankName;
                bankDetails.AccountName = request.AccountName;
                bankDetails.AccountNumber = request.AccountNumber;
                bankDetails.ModifiedAt = DateTime.UtcNow;

                await _tenantUow.GetRepository<CompanyBankDetails>().UpdateAsync(bankDetails);

                var response = _mapper.Map<CompanyBankDetailsResponse>(bankDetails);
                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> DeleteCompanyBankDetailsAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<bool>();

            try
            {
                var bankDetails = await _tenantUow.GetRepository<CompanyBankDetails>()
                    .Table(false)
                    .FirstOrDefaultAsync(b => b.Id == id);

                if (bankDetails == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_COMPANY_BANK_DETAILS_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Prevent deletion of default bank details if there are other options
                if (bankDetails.IsDefault)
                {
                    var otherBankDetails = await _tenantUow.GetRepository<CompanyBankDetails>()
                        .Table(true)
                        .Where(b => b.Id != id)
                        .AnyAsync();

                    if (otherBankDetails)
                    {
                        serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_CANNOT_DELETE_DEFAULT_BANK_DETAILS.ToString()));
                        return serviceResponse;
                    }
                }

                bankDetails.IsDeleted = true;
                bankDetails.DeletedAt = DateTime.UtcNow;

                await _tenantUow.GetRepository<CompanyBankDetails>().UpdateAsync(bankDetails);

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<List<CompanyBankDetailsListingResponse>>> GetCompanyBankDetailsListingAsync()
        {
            var serviceResponse = new ServiceResponse<List<CompanyBankDetailsListingResponse>>();

            try
            {
                var bankDetailsList = await _tenantUow.GetRepository<CompanyBankDetails>()
                    .Table(true)
                    .OrderByDescending(b => b.IsDefault)
                    .ThenByDescending(b => b.CreatedAt)
                    .ToListAsync();

                var responses = bankDetailsList.Select(b => new CompanyBankDetailsListingResponse
                {
                    Id = b.Id,
                    BankName = b.BankName,
                    AccountNumber = b.AccountNumber,
                    AccountName = b.AccountName,
                    IsDefault = b.IsDefault
                }).ToList();

                serviceResponse.Data = responses;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<CompanyBankDetailsResponse>> GetCompanyBankDetailsByIdAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<CompanyBankDetailsResponse>();

            try
            {
                var bankDetails = await _tenantUow.GetRepository<CompanyBankDetails>()
                    .Table(true)
                    .FirstOrDefaultAsync(b => b.Id == id);

                if (bankDetails == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_COMPANY_BANK_DETAILS_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                var response = _mapper.Map<CompanyBankDetailsResponse>(bankDetails);
                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<CompanyBankDetailsResponse>> MarkAsDefaultAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<CompanyBankDetailsResponse>();

            try
            {
                var bankDetails = await _tenantUow.GetRepository<CompanyBankDetails>()
                    .Table(false)
                    .FirstOrDefaultAsync(b => b.Id == id);

                if (bankDetails == null)
                {
                    serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_COMPANY_BANK_DETAILS_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Unmark all other bank details as default
                var allBankDetails = await _tenantUow.GetRepository<CompanyBankDetails>()
                    .Table(false)
                    .Where(b => b.IsDefault)
                    .ToListAsync();

                foreach (var bd in allBankDetails)
                {
                    bd.IsDefault = false;
                    bd.ModifiedAt = DateTime.UtcNow;
                }

                await _tenantUow.GetRepository<CompanyBankDetails>().UpdateAsync(allBankDetails);

                // Mark the selected one as default
                bankDetails.IsDefault = true;
                bankDetails.ModifiedAt = DateTime.UtcNow;

                await _tenantUow.GetRepository<CompanyBankDetails>().UpdateAsync(bankDetails);

                var response = _mapper.Map<CompanyBankDetailsResponse>(bankDetails);
                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex.Message));
                return serviceResponse;
            }
        }
    }
}
