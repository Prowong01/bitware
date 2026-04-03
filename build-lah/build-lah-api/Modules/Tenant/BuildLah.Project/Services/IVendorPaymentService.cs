using BuildLah.Commons;
using BuildLah.Library.Core;
using BuildLah.Project.Dtos;

namespace BuildLah.Project.Services
{
    public interface IVendorPaymentService
    {
        Task<ServiceResponse<VendorPaymentResponse>> CreateVendorPaymentAsync(Guid vendorInvoiceId, CreateVendorPaymentRequest request, string tenantId, string userId, string userFullName);
        Task<ServiceResponse<VendorPaymentResponse>> GetVendorPaymentByIdAsync(Guid id);
        Task<ServiceResponse<PagedList<VendorPaymentListingResponse>>> GetVendorPaymentListingAsync(Guid vendorInvoiceId, GetVendorPaymentsRequest request);
        Task<ServiceResponse<bool>> VoidVendorPaymentAsync(Guid id, VoidPaymentRequest request);

        /// <summary>
        /// Get vendor payments for analytics dashboard (Portfolio)
        /// </summary>
        /// <param name="request">Request parameters</param>
        /// <param name="isAdmin">True if user is admin (sees all), false if tenant-user (sees only assigned)</param>
        /// <param name="userId">User ID for filtering (null if admin, required if not admin)</param>
        Task<ServiceResponse<PagedList<PortfolioVendorPaymentListingResponse>>> GetPortfolioVendorPaymentListingAsync(GetPortfolioVendorPaymentsListingRequest request, bool isAdmin, Guid? userId);

        /// <summary>
        /// Export vendor payments to Excel
        /// </summary>
        /// <param name="request">Request parameters</param>
        /// <param name="isAdmin">True if user is admin (sees all), false if tenant-user (sees only assigned)</param>
        /// <param name="userId">User ID for filtering (null if admin, required if not admin)</param>
        Task<ServiceResponse<byte[]>> ExportVendorPaymentsAsync(GetPortfolioVendorPaymentsListingRequest request, bool isAdmin, Guid? userId);
    }
}
