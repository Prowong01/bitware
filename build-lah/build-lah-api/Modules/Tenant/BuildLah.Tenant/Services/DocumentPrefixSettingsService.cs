using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.Data.Core;
using BuildLah.Tenant.Domains;
using BuildLah.Tenant.Dtos;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading.Tasks;

namespace BuildLah.Tenant.Services
{
    public class DocumentPrefixSettingsService : IDocumentPrefixSettingsService
    {
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IErrorMessages _errorMessages;

        public DocumentPrefixSettingsService(
            ITenantUnitOfWork tenantUow,
            IErrorMessages errorMessages)
        {
            _tenantUow = tenantUow;
            _errorMessages = errorMessages;
        }

        public async Task<ServiceResponse<DocumentPrefixSettingsResponse>> GetDocumentPrefixSettingsAsync()
        {
            var serviceResponse = new ServiceResponse<DocumentPrefixSettingsResponse>();

            try
            {
                var settings = await GetOrCreateSettingsAsync();

                var response = new DocumentPrefixSettingsResponse
                {
                    Id = settings.Id,
                    ProjectPrefix = settings.ProjectPrefix,
                    QuotationPrefix = settings.QuotationPrefix,
                    VarianceOrderPrefix = settings.VarianceOrderPrefix,
                    ClientInvoicePrefix = settings.ClientInvoicePrefix,
                    ClientPaymentPrefix = settings.ClientPaymentPrefix,
                    VendorInvoicePrefix = settings.VendorInvoicePrefix,
                    VendorPaymentPrefix = settings.VendorPaymentPrefix
                };

                serviceResponse.Data = response;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<ServiceResponse<DocumentPrefixSettingsResponse>> UpdateDocumentPrefixSettingsAsync(UpdateDocumentPrefixSettingsRequest request)
        {
            var serviceResponse = new ServiceResponse<DocumentPrefixSettingsResponse>();

            try
            {
                var settings = await GetOrCreateSettingsAsync();

                // Update only provided fields (auto-uppercase and trim)
                if (!string.IsNullOrWhiteSpace(request.ProjectPrefix))
                    settings.ProjectPrefix = request.ProjectPrefix.Trim().ToUpper();

                if (!string.IsNullOrWhiteSpace(request.QuotationPrefix))
                    settings.QuotationPrefix = request.QuotationPrefix.Trim().ToUpper();

                if (!string.IsNullOrWhiteSpace(request.VarianceOrderPrefix))
                    settings.VarianceOrderPrefix = request.VarianceOrderPrefix.Trim().ToUpper();

                if (!string.IsNullOrWhiteSpace(request.ClientInvoicePrefix))
                    settings.ClientInvoicePrefix = request.ClientInvoicePrefix.Trim().ToUpper();

                if (!string.IsNullOrWhiteSpace(request.ClientPaymentPrefix))
                    settings.ClientPaymentPrefix = request.ClientPaymentPrefix.Trim().ToUpper();

                if (!string.IsNullOrWhiteSpace(request.VendorInvoicePrefix))
                    settings.VendorInvoicePrefix = request.VendorInvoicePrefix.Trim().ToUpper();

                if (!string.IsNullOrWhiteSpace(request.VendorPaymentPrefix))
                    settings.VendorPaymentPrefix = request.VendorPaymentPrefix.Trim().ToUpper();

                settings.ModifiedAt = DateTime.UtcNow;

                _tenantUow.GetRepository<DocumentPrefixSettings>().Update(settings);
                await _tenantUow.SaveChangesAsync();

                var response = new DocumentPrefixSettingsResponse
                {
                    Id = settings.Id,
                    ProjectPrefix = settings.ProjectPrefix,
                    QuotationPrefix = settings.QuotationPrefix,
                    VarianceOrderPrefix = settings.VarianceOrderPrefix,
                    ClientInvoicePrefix = settings.ClientInvoicePrefix,
                    ClientPaymentPrefix = settings.ClientPaymentPrefix,
                    VendorInvoicePrefix = settings.VendorInvoicePrefix,
                    VendorPaymentPrefix = settings.VendorPaymentPrefix
                };

                serviceResponse.Data = response;
            }
            catch (Exception ex)
            {
                serviceResponse.AddError(_errorMessages.Exception(ex));
            }

            return serviceResponse;
        }

        public async Task<string> GetPrefixAsync(DocumentEntityType entityType)
        {
            var settings = await GetOrCreateSettingsAsync();

            return entityType switch
            {
                DocumentEntityType.Project => settings.ProjectPrefix,
                DocumentEntityType.Quotation => settings.QuotationPrefix,
                DocumentEntityType.VarianceOrder => settings.VarianceOrderPrefix,
                DocumentEntityType.ClientInvoice => settings.ClientInvoicePrefix,
                DocumentEntityType.ClientPayment => settings.ClientPaymentPrefix,
                DocumentEntityType.VendorInvoice => settings.VendorInvoicePrefix,
                DocumentEntityType.VendorPayment => settings.VendorPaymentPrefix,
                _ => throw new ArgumentException($"Unknown entity type: {entityType}")
            };
        }

        /// <summary>
        /// Get existing settings or create with defaults if not exists
        /// </summary>
        private async Task<DocumentPrefixSettings> GetOrCreateSettingsAsync()
        {
            var settingsRepo = _tenantUow.GetRepository<DocumentPrefixSettings>();
            var settings = await settingsRepo.Table(false).FirstOrDefaultAsync();

            if (settings == null)
            {
                // Create default settings
                settings = new DocumentPrefixSettings
                {
                    Id = Guid.NewGuid(),
                    ProjectPrefix = "P",
                    QuotationPrefix = "Q",
                    VarianceOrderPrefix = "VO",
                    ClientInvoicePrefix = "INV",
                    ClientPaymentPrefix = "PMT",
                    VendorInvoicePrefix = "VINV",
                    VendorPaymentPrefix = "VPMT",
                    CreatedAt = DateTime.UtcNow
                };

                await settingsRepo.InsertAsync(settings);
                await _tenantUow.SaveChangesAsync();
            }

            return settings;
        }
    }
}
