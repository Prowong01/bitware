using AngleSharp;
using AutoMapper;
using BuildLah.AzureDatabaseService.Models;
using BuildLah.AzureDatabaseService.Services;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Data.Core;
using BuildLah.EfCore;
using BuildLah.Jwt.Services;
using BuildLah.Library.Constants;
using BuildLah.Library.Core;
using BuildLah.Library.Helper;
using BuildLah.Product.Domains;
using BuildLah.Subscription.Domains;
using BuildLah.Subscription.Dtos;
using BuildLah.Subscription.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Subscription.Services
{
    public class SubscriptionService : ISubscriptionService
    {
        private readonly IMasterUnitOfWork _masterUow;
        private readonly IPoolService _poolService;
        private readonly ILogger<SubscriptionService> _logger;
        private readonly IErrorMessages _errorMessages;
        private readonly IMapper _mapper;
        private readonly IEncryptionService _encryptionService;
        public SubscriptionService(
                IMasterUnitOfWork masterUow,
                IPoolService poolService,
                ILogger<SubscriptionService> logger,
                IErrorMessages errorMessages,
                IMapper mapper,
                IEncryptionService encryptionService
            )
        {
            _masterUow = masterUow;
            _poolService = poolService;
            _logger = logger;
            _errorMessages = errorMessages;
            _mapper = mapper;
            _encryptionService = encryptionService;
        }

        public async Task<PreSubscription> CreatePreSubscriptionAsync(CreatePreSubscriptionRequest dto)
        {
            var product = await _masterUow.GetRepository<ProductCurrency>()
                .Table(true)
                .Include(x => x.Product)
                .Include(x => x.Currency)
                .FirstOrDefaultAsync(x => x.Id == dto.ProductCurrencyId);

            var newPreSubscription = new PreSubscription
            {
                TenantId = dto.TenantId,
                AdminName = dto.AdminName,
                CompanyName = dto.CompanyName,
                Email = dto.Email,
                IdentityNo = dto.IdentityNo, // Assuming IdentityNo is not required for tenant registration
                PhoneNumber = PhoneNumberHelper.FormatPhoneNumber(dto.PhoneNumber, product.Currency.CountryCode), // Assuming PhoneNumber is not required for tenant registration
                PasswordHash = dto.PasswordHash,
                ProductCurrencyId = dto.ProductCurrencyId,
                PoolCategory = product.Product.PoolCategory,
                Status = PreSubscriptionStatus.New,
                VerificationToken = _encryptionService.GenerateSecureToken(),
            };

            await _masterUow.GetRepository<PreSubscription>().InsertAsync(newPreSubscription);

            return newPreSubscription;
        }

        public async Task<bool> CreateSubscriptionAsync(PreSubscription preSubscription)
        {
            using (var backgroundMasterUow = new MasterUnitOfWork(AppSettings.GetDBConnection()))
            {
                var product = await backgroundMasterUow.GetRepository<ProductCurrency>()
                 .Table(false)
                 .Include(x => x.Product)
                 .FirstOrDefaultAsync(x => x.Id == preSubscription.ProductCurrencyId);

                var existingSubscription = await backgroundMasterUow.GetRepository<Domains.Subscription>()
                    .Table(false)
                    .FirstOrDefaultAsync(x => x.TenantId == preSubscription.TenantId);

                var newSubscription = new Domains.Subscription()
                {
                    TenantId = preSubscription.TenantId,
                    AdminName = preSubscription.AdminName,
                    CompanyName = preSubscription.CompanyName,
                    Email = preSubscription.Email,
                    AdminCount = 1,
                    UserCount = 0,
                    MonthlyAmount = product.AdminPrice,
                    Product = product,
                    SubscriptionStatus = SubscriptionStatus.Active, // Initial status set to Pending
                    SubscriptionEndDate = DateTime.UtcNow.AddMonths(1), // Assuming a 1 month subscription period
                };

                var model = new CreateTenantDatabaseModel
                {
                    CompanyName = preSubscription.CompanyName,
                    TenantId = preSubscription.TenantId,
                    FullName = preSubscription.AdminName,
                    Email = preSubscription.Email,
                    IdentityNo = preSubscription.IdentityNo, // Assuming IdentityNo is not required for tenant registration
                    PhoneNumber = preSubscription.PhoneNumber, // Assuming PhoneNumber is not required for tenant registration
                    PasswordHash = preSubscription.PasswordHash
                };

                var existingPreSubscription = await backgroundMasterUow.GetRepository<PreSubscription>().Table(false).FirstOrDefaultAsync(x => x.Id == preSubscription.Id);

                try
                {
                    backgroundMasterUow.BeginTransaction();

                    if (existingSubscription == null)
                    {
                        await backgroundMasterUow.GetRepository<Domains.Subscription>().InsertAsync(newSubscription);
                    }

                    existingPreSubscription.Status = PreSubscriptionStatus.CreatingDatabase;

                    await backgroundMasterUow.GetRepository<PreSubscription>().UpdateAsync(existingPreSubscription);

                    backgroundMasterUow.CommitTransaction();
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Failed to create subscription for tenant {TenantId}", preSubscription.TenantId);
                    backgroundMasterUow.RollbackTransaction();

                    // Reset the pre-subscription status to New
                    preSubscription.Status = PreSubscriptionStatus.New;
                    await backgroundMasterUow.GetRepository<PreSubscription>().UpdateAsync(preSubscription);

                    throw new Exception("Failed to create subscription", ex);
                }

                try
                {
                    backgroundMasterUow.BeginTransaction();

                    var poolDatabase = await _poolService.CreateTenantDatabaseAsync(product.Product.PoolCategory, preSubscription.CompanyName, model);

                    if (existingSubscription == null)
                    {
                        newSubscription.PoolDatabase = poolDatabase;
                        await backgroundMasterUow.GetRepository<Domains.Subscription>().UpdateAsync(newSubscription);
                    }
                    else
                    {
                        existingSubscription.PoolDatabase = poolDatabase;
                        await backgroundMasterUow.GetRepository<Domains.Subscription>().UpdateAsync(existingSubscription);
                    }

                    existingPreSubscription.Status = PreSubscriptionStatus.FinalizingRegistration;


                    await backgroundMasterUow.GetRepository<PreSubscription>().UpdateAsync(existingPreSubscription);
                    await backgroundMasterUow.SaveChangesAsync();

                    backgroundMasterUow.CommitTransaction();
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Failed to create tenant database for tenant {TenantId}", preSubscription.TenantId);
                    backgroundMasterUow.RollbackTransaction();

                    // Reset the pre-subscription status to New
                    using (var resetUow = new MasterUnitOfWork(AppSettings.GetDBConnection()))
                    {
                        preSubscription.Status = PreSubscriptionStatus.New;
                        await resetUow.GetRepository<PreSubscription>().UpdateAsync(preSubscription);
                    }

                    throw new Exception("Failed to create tenant database", ex);
                }

                existingPreSubscription.Status = PreSubscriptionStatus.Completed;
                await backgroundMasterUow.GetRepository<PreSubscription>().UpdateAsync(existingPreSubscription);

                return true;
            }
        }

        public async Task<ServiceResponse<bool>> DeactivateSubscriptionAsync(string tenantId)
        {
            var serviceResponse = new ServiceResponse<bool>();
            var subscription = await _masterUow.GetRepository<Subscription.Domains.Subscription>()
                .Table(false)
                .Include(x => x.PoolDatabase)
                .FirstOrDefaultAsync(x => x.TenantId == tenantId);

            subscription.SubscriptionStatus = SubscriptionStatus.Inactive;            

            try
            {
                await DeactivatePaymentGateway(subscription.IPay88Id);
                await _masterUow.GetRepository<Subscription.Domains.Subscription>().UpdateAsync(subscription);

                serviceResponse.Data = true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to deactivate subscription for tenant {TenantId}", tenantId);
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task DeleteSubscriptionAsync()
        {
            var subscriptions = await _masterUow.GetRepository<Domains.Subscription>()
                .Table(false)
                .Include(x => x.PoolDatabase)
                .Where(x => x.SubscriptionStatus == SubscriptionStatus.Inactive && x.SubscriptionEndDate < DateTime.UtcNow.AddDays(-30))
                .ToListAsync();

            _masterUow.BeginTransaction();

            try
            {
                foreach (var subscription in subscriptions)
                {
                    await _poolService.DeactivateTenantDatabaseAsync(subscription.PoolDatabase.DatabaseName);
                    await _masterUow.GetRepository<Subscription.Domains.Subscription>().DeleteAsync(subscription);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to delete subscription");
                _masterUow.RollbackTransaction();
            }
        }


        public async Task<ServiceResponse<bool>> ReactivateSubscriptionAsync(string tenantId)
        {
            var serviceResponse = new ServiceResponse<bool>();
            var subscription = await _masterUow.GetRepository<Subscription.Domains.Subscription>()
                .Table(false)
                .Include(x => x.PoolDatabase)
                .FirstOrDefaultAsync(x => x.TenantId == tenantId);

            subscription.SubscriptionStatus = SubscriptionStatus.Active;

            try
            {
                await ReactivatePaymentGateway(subscription.IPay88Id);
                await _masterUow.GetRepository<Subscription.Domains.Subscription>().UpdateAsync(subscription);

                serviceResponse.Data = true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to deactivate subscription for tenant {TenantId}", tenantId);
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task DeletePreSubscriptionAsync()
        {
            var preSubscriptionList = await _masterUow.GetRepository<PreSubscription>()
                .Table(false)
                .Where(x => x.Status == PreSubscriptionStatus.Completed || x.CreatedAt < DateTime.UtcNow.AddDays(-30)) // Assuming we delete pre-subscriptions older than 30 days
                .ToListAsync();

            await _masterUow.GetRepository<PreSubscription>().DeleteAsync(preSubscriptionList);
        }

        public async Task<ServiceResponse<bool>> RenewSubscriptionAsync(string tenantId)
        {
            var serviceResponse = new ServiceResponse<bool>();

            var subscription = await _masterUow.GetRepository<Subscription.Domains.Subscription>()
                .Table(false)
                .FirstOrDefaultAsync(x => x.TenantId == tenantId);

            if (subscription == null)
            {
                serviceResponse.AddError(_errorMessages.BadRequest(ErrorCode.ERR_SUBSCRIPTION_NOT_FOUND.ToString()));
                return serviceResponse;
            }

            subscription.SubscriptionEndDate = subscription.SubscriptionEndDate?.AddMonths(1); // Assuming a 1 month renewal period

            serviceResponse.Data = true;
            return serviceResponse;
        }

        #region private methods
        private async Task<bool> DeactivatePaymentGateway(string ipay88Id)
        {
            // Future Implementation for deactivating payment gateway
            return true;
        }

        private async Task<bool> ReactivatePaymentGateway(string ipay88Id)
        {
            // Future Implementation for reactivating payment gateway
            return true;
        }
        #endregion
    }
}
