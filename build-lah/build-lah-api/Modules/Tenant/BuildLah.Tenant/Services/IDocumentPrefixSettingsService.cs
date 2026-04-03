using BuildLah.Commons;
using BuildLah.Tenant.Dtos;
using System.Threading.Tasks;

namespace BuildLah.Tenant.Services
{
    /// <summary>
    /// Document entity types that use prefixes
    /// </summary>
    public enum DocumentEntityType
    {
        Project,
        Quotation,
        VarianceOrder,
        ClientInvoice,
        ClientPayment,
        VendorInvoice,
        VendorPayment
    }

    public interface IDocumentPrefixSettingsService
    {
        /// <summary>
        /// Get document prefix settings for current tenant
        /// </summary>
        Task<ServiceResponse<DocumentPrefixSettingsResponse>> GetDocumentPrefixSettingsAsync();

        /// <summary>
        /// Update document prefix settings for current tenant
        /// </summary>
        Task<ServiceResponse<DocumentPrefixSettingsResponse>> UpdateDocumentPrefixSettingsAsync(UpdateDocumentPrefixSettingsRequest request);

        /// <summary>
        /// Get prefix for specific entity type
        /// </summary>
        /// <param name="entityType">Entity type (Project, Quotation, etc.)</param>
        Task<string> GetPrefixAsync(DocumentEntityType entityType);
    }
}
