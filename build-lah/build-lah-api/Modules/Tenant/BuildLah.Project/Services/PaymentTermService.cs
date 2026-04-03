using AutoMapper;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Data.Core;
using BuildLah.Library.Core;
using BuildLah.Project.Domains;
using BuildLah.Project.Dtos;
using BuildLah.Project.Models;
using BuildLah.Project.Validators;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace BuildLah.Project.Services
{
    public class PaymentTermService : IPaymentTermService
    {
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IMapper _mapper;
        private readonly IErrorMessages _errorMessage;
        private readonly PaymentTermSettings _settings;

        public PaymentTermService(
            ITenantUnitOfWork tenantUow,
            IMapper mapper,
            IErrorMessages errorMessage,
            IOptions<PaymentTermSettings> settings)
        {
            _tenantUow = tenantUow;
            _mapper = mapper;
            _errorMessage = errorMessage;
            _settings = settings.Value;
        }

        public async Task<ServiceResponse<PaymentTermResponse>> CreatePaymentTermAsync(CreatePaymentTermRequest request)
        {
            var serviceResponse = new ServiceResponse<PaymentTermResponse>();

            try
            {
                // Validate request
                var validator = new CreatePaymentTermRequestValidator(Options.Create(_settings));
                var validateResult = await validator.ValidateAsync(request);
                if (validateResult.Errors.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validateResult.Errors.FirstOrDefault().ErrorMessage, validateResult.Errors.FirstOrDefault().ErrorCode));
                    return serviceResponse;
                }

                // Validate that stage percentages sum to 100%
                if (request.Stages != null && request.Stages.Any())
                {
                    decimal totalPercentage = request.Stages.Sum(s => s.Percentage);
                    if (Math.Abs(totalPercentage - 100m) > 0.01m)
                    {
                        serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PAYMENT_TERM_PERCENTAGE_MUST_SUM_TO_100.ToString()));
                        return serviceResponse;
                    }
                }

                // Check for duplicate name
                var existingPaymentTerm = await _tenantUow.GetRepository<PaymentTerm>()
                    .Table(true)
                    .FirstOrDefaultAsync(x => x.Name == request.Name);

                if (existingPaymentTerm != null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PAYMENT_TERM_NAME_ALREADY_EXISTS.ToString()));
                    return serviceResponse;
                }

                _tenantUow.BeginTransaction();

                // If setting as default, we need transaction (updating old default + inserting new)
                if (request.IsDefault)
                {
                    await UnmarkPreviousDefaultAsync();
                }

                // Map and save
                var paymentTerm = _mapper.Map<PaymentTerm>(request);
                paymentTerm.CreatedAt = DateTime.UtcNow;

                // Map stages from request
                if (request.Stages != null && request.Stages.Any())
                {
                    paymentTerm.Stages = request.Stages.Select(s => new PaymentTermStage
                    {
                        StageNumber = s.StageNumber,
                        Milestone = s.Milestone,
                        Percentage = s.Percentage,
                        CreatedAt = DateTime.UtcNow
                    }).ToList();
                }

                await _tenantUow.GetRepository<PaymentTerm>().InsertAsync(paymentTerm);

                _tenantUow.CommitTransaction();

                // Map to response
                var response = _mapper.Map<PaymentTermResponse>(paymentTerm);

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<PaymentTermResponse>> GetPaymentTermByIdAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<PaymentTermResponse>();

            try
            {
                var paymentTerm = await _tenantUow.GetRepository<PaymentTerm>()
                    .Table(true)
                    .Include(x => x.Stages)
                    .FirstOrDefaultAsync(x => x.Id == id);

                if (paymentTerm == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PAYMENT_TERM_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Map to response
                var response = _mapper.Map<PaymentTermResponse>(paymentTerm);

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<PaymentTermResponse>> UpdatePaymentTermAsync(Guid id, UpdatePaymentTermRequest request)
        {
            var serviceResponse = new ServiceResponse<PaymentTermResponse>();

            try
            {
                // Validate request
                var validator = new UpdatePaymentTermRequestValidator(Options.Create(_settings));
                var validateResult = await validator.ValidateAsync(request);
                if (validateResult.Errors.Any())
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(validateResult.Errors.FirstOrDefault().ErrorMessage, validateResult.Errors.FirstOrDefault().ErrorCode));
                    return serviceResponse;
                }

                var paymentTerm = await _tenantUow.GetRepository<PaymentTerm>()
                    .Table(false)
                    .Include(x => x.Stages)
                    .FirstOrDefaultAsync(x => x.Id == id);

                if (paymentTerm == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PAYMENT_TERM_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Check for duplicate name (excluding current record)
                if (!string.IsNullOrEmpty(request.Name))
                {
                    var existingPaymentTerm = await _tenantUow.GetRepository<PaymentTerm>()
                        .Table(true)
                        .FirstOrDefaultAsync(x => x.Name == request.Name && x.Id != id);

                    if (existingPaymentTerm != null)
                    {
                        serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PAYMENT_TERM_NAME_ALREADY_EXISTS.ToString()));
                        return serviceResponse;
                    }
                }

                _tenantUow.BeginTransaction();

                var wasDefault = paymentTerm.IsDefault;

                if (request.IsDefault.HasValue && request.IsDefault.Value && !wasDefault)
                {
                    await UnmarkPreviousDefaultAsync();
                }

                // Update fields
                if (!string.IsNullOrEmpty(request.Name))
                {
                    paymentTerm.Name = request.Name;
                }

                if (request.IsDefault.HasValue)
                {
                    paymentTerm.IsDefault = request.IsDefault.Value;
                }

                paymentTerm.ModifiedAt = DateTime.UtcNow;

                // Update stages - remove old stages and add new ones
                if (request.Stages != null)
                {
                    // Delete all existing stages using a separate query
                    var stagesToDelete = await _tenantUow.GetRepository<PaymentTermStage>()
                        .Table(false)
                        .Where(s => s.PaymentTermId == id)
                        .ToListAsync();

                    foreach (var stage in stagesToDelete)
                    {
                        await _tenantUow.GetRepository<PaymentTermStage>().DeleteAsync(stage);
                    }

                    // Save to commit deletes
                    await _tenantUow.SaveChangesAsync();

                    // Insert new stages
                    foreach (var stageRequest in request.Stages)
                    {
                        var newStage = new PaymentTermStage
                        {
                            Id = Guid.NewGuid(), // Ensure new ID
                            PaymentTermId = id,
                            StageNumber = stageRequest.StageNumber,
                            Milestone = stageRequest.Milestone,
                            Percentage = stageRequest.Percentage,
                            CreatedAt = DateTime.UtcNow
                        };
                        await _tenantUow.GetRepository<PaymentTermStage>().InsertAsync(newStage);
                    }
                }

                await _tenantUow.GetRepository<PaymentTerm>().UpdateAsync(paymentTerm);

                _tenantUow.CommitTransaction();

                // Map to response
                var response = _mapper.Map<PaymentTermResponse>(paymentTerm);

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<bool>> DeletePaymentTermAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<bool>();

            try
            {
                var paymentTerm = await _tenantUow.GetRepository<PaymentTerm>()
                    .Table(false)
                    .FirstOrDefaultAsync(x => x.Id == id);

                if (paymentTerm == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PAYMENT_TERM_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Cannot delete default payment term
                if (paymentTerm.IsDefault)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PAYMENT_TERM_CANNOT_DELETE_DEFAULT.ToString()));
                    return serviceResponse;
                }

                // Soft delete
                paymentTerm.IsDeleted = true;
                paymentTerm.DeletedAt = DateTime.UtcNow;

                await _tenantUow.GetRepository<PaymentTerm>().UpdateAsync(paymentTerm);

                serviceResponse.Data = true;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<PaymentTermResponse>> DuplicatePaymentTermAsync(Guid id)
        {
            var serviceResponse = new ServiceResponse<PaymentTermResponse>();

            try
            {
                var originalPaymentTerm = await _tenantUow.GetRepository<PaymentTerm>()
                    .Table(true)
                    .Include(x => x.Stages)
                    .FirstOrDefaultAsync(x => x.Id == id);

                if (originalPaymentTerm == null)
                {
                    serviceResponse.AddError(_errorMessage.BadRequest(ErrorCode.ERR_PAYMENT_TERM_NOT_FOUND.ToString()));
                    return serviceResponse;
                }

                // Generate unique name with " (Copy)" suffix
                var newName = await GenerateUniqueCopyNameAsync(originalPaymentTerm.Name);

                _tenantUow.BeginTransaction();

                // Create duplicate
                var duplicatePaymentTerm = new PaymentTerm
                {
                    Name = newName,
                    IsDefault = false,
                    CreatedAt = DateTime.UtcNow,
                    Stages = originalPaymentTerm.Stages.Select(s => new PaymentTermStage
                    {
                        StageNumber = s.StageNumber,
                        Milestone = s.Milestone,
                        Percentage = s.Percentage,
                        CreatedAt = DateTime.UtcNow
                    }).ToList()
                };

                await _tenantUow.GetRepository<PaymentTerm>().InsertAsync(duplicatePaymentTerm);

                _tenantUow.CommitTransaction();

                // Map to response
                var response = _mapper.Map<PaymentTermResponse>(duplicatePaymentTerm);

                serviceResponse.Data = response;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                _tenantUow.RollbackTransaction();
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        public async Task<ServiceResponse<List<PaymentTermResponse>>> GetAllPaymentTermsAsync()
        {
            var serviceResponse = new ServiceResponse<List<PaymentTermResponse>>();

            try
            {
                var paymentTerms = await _tenantUow.GetRepository<PaymentTerm>()
                    .Table(true)
                    .Include(x => x.Stages)
                    .OrderByDescending(x => x.CreatedAt)
                    .ToListAsync();

                var responses = new List<PaymentTermResponse>();

                foreach (var paymentTerm in paymentTerms)
                {
                    var response = _mapper.Map<PaymentTermResponse>(paymentTerm);
                    responses.Add(response);
                }

                serviceResponse.Data = responses;
                return serviceResponse;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessage.Exception(ex.Message));
                return serviceResponse;
            }
        }

        #region Private Helper Methods

        private async Task UnmarkPreviousDefaultAsync()
        {
            var currentDefault = await _tenantUow.GetRepository<PaymentTerm>()
                .Table(false)
                .FirstOrDefaultAsync(x => x.IsDefault);

            if (currentDefault != null)
            {
                currentDefault.IsDefault = false;
                currentDefault.ModifiedAt = DateTime.UtcNow;
                await _tenantUow.GetRepository<PaymentTerm>().UpdateAsync(currentDefault);
            }
        }

        private async Task<string> GenerateUniqueCopyNameAsync(string originalName)
        {
            var baseName = originalName;
            var copyName = $"{baseName} (Copy)";

            // Check if name exists
            var exists = await _tenantUow.GetRepository<PaymentTerm>()
                .Table(true)
                .AnyAsync(x => x.Name == copyName);

            if (!exists)
                return copyName;

            // Generate numbered copies: (Copy 1), (Copy 2), etc.
            int counter = 1;
            while (true)
            {
                copyName = $"{baseName} (Copy {counter})";
                exists = await _tenantUow.GetRepository<PaymentTerm>()
                    .Table(true)
                    .AnyAsync(x => x.Name == copyName);

                if (!exists)
                    return copyName;

                counter++;

                // Safety limit to prevent infinite loops
                if (counter > 1000)
                    return $"{baseName} (Copy {Guid.NewGuid().ToString().Substring(0, 8)})";
            }
        }

        #endregion
    }
}
