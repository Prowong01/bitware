using BuildLah.Commons;
using BuildLah.Library.Core;
using BuildLah.Project.Dtos;
using System;
using System.Threading.Tasks;

namespace BuildLah.Project.Services
{
    public interface IVendorInvoiceService
    {
        Task<ServiceResponse<VendorInvoiceResponse>> CreateVendorInvoiceAsync(Guid projectId, CreateVendorInvoiceRequest request, string tenantId, string userId, string userFullName);
        Task<ServiceResponse<VendorInvoiceResponse>> GetVendorInvoiceByIdAsync(Guid id);
        Task<ServiceResponse<PagedList<VendorInvoiceListingResponse>>> GetAllVendorInvoicesAsync(Guid projectId, GetVendorInvoicesRequest request);
        Task<ServiceResponse<VendorInvoiceResponse>> UpdateVendorInvoiceAsync(Guid id, UpdateVendorInvoiceRequest request, string tenantId, string userId, string userFullName);
        Task<ServiceResponse<VendorInvoiceResponse>> IssueVendorInvoiceAsync(Guid id);
        Task<ServiceResponse<bool>> VoidVendorInvoiceAsync(Guid id, VoidInvoiceRequest request);
        Task<ServiceResponse<VendorInvoiceResponse>> GetCurrentActiveInvoiceAsync(Guid projectId);
        Task<ServiceResponse<PagedList<VendorInvoiceListingResponse>>> GetVendorInvoiceListingByVendorIdAsync(GetVendorInvoicesByVendorIdRequest request);
    }
}
