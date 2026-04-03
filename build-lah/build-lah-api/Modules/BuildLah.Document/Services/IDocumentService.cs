using BuildLah.Commons;
using System;
using System.Threading.Tasks;

namespace BuildLah.Document.Services
{
    public interface IDocumentService
    {
        Task<ServiceResponse<byte[]>> GenerateSoaPdfAsync(Guid projectId);
        Task<ServiceResponse<bool>> GenerateHandoverFormPdfAsync(Guid handoverFormId, string tenantId, string userId, string userFullName);
        Task<ServiceResponse<bool>> GenerateSiteUpdateFormPdfAsync(Guid siteUpdateFormId, string tenantId, string userId, string userFullName);
        Task<ServiceResponse<bool>> GenerateDefectChecklistFormPdfAsync(Guid defectChecklistFormId, string tenantId, string userId, string userFullName);
        Task<ServiceResponse<bool>> GenerateWarrantyFormPdfAsync(Guid warrantyFormId, string tenantId, string userId, string userFullName);

        // Future methods:
        // Task<ServiceResponse<byte[]>> GenerateClientInvoicePdfAsync(Guid invoiceId);
        // Task<ServiceResponse<byte[]>> GenerateVendorInvoicePdfAsync(Guid invoiceId);
        // Task<ServiceResponse<byte[]>> GenerateQuotationPdfAsync(Guid quotationId);
    }
}
