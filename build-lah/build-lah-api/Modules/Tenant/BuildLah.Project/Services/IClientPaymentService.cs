using BuildLah.Commons;
using BuildLah.Library.Core;
using BuildLah.Project.Dtos;

namespace BuildLah.Project.Services
{
    public interface IClientPaymentService
    {
        Task<ServiceResponse<ClientPaymentResponse>> CreateClientPaymentAsync(Guid userId, Guid clientInvoiceId, CreateClientPaymentRequest request, string tenantId, string userFullName);
        Task<ServiceResponse<ClientPaymentResponse>> GetPaymentByIdAsync(Guid id);
        Task<ServiceResponse<PagedList<ClientPaymentListingResponse>>> GetClientPaymentListingAsync(Guid clientInvoiceId, GetClientPaymentsRequest request);
        Task<ServiceResponse<bool>> VoidPaymentAsync(Guid userId, Guid id, VoidPaymentRequest request);

        /// <summary>
        /// Get client collections for analytics dashboard
        /// </summary>
        /// <param name="request">Request parameters</param>
        /// <param name="isAdmin">True if user is admin (sees all), false if tenant-user (sees only assigned)</param>
        /// <param name="userId">User ID for filtering (null if admin, required if not admin)</param>
        Task<ServiceResponse<PagedList<ClientCollectionListingResponse>>> GetClientCollectionsAsync(GetClientCollectionsRequest request, bool isAdmin, Guid? userId);

        /// <summary>
        /// Export client collections to Excel
        /// </summary>
        /// <param name="request">Request parameters</param>
        /// <param name="isAdmin">True if user is admin (sees all), false if tenant-user (sees only assigned)</param>
        /// <param name="userId">User ID for filtering (null if admin, required if not admin)</param>
        Task<ServiceResponse<byte[]>> ExportClientCollectionsAsync(GetClientCollectionsRequest request, bool isAdmin, Guid? userId);
    }
}
