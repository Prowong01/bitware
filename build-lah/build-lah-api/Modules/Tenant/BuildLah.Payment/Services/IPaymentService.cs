using BuildLah.Commons;
using BuildLah.Library.Core;
using BuildLah.Project.Dtos;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Payment.Services
{
    public interface IPaymentService
    {
        Task<ServiceResponse<PagedList<PaymentTermListingResponse>>> GetPaymentTermListing(GetPaymentTermsRequest request);

        /// <summary>
        /// Get Statement of Account for a project
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <returns>Complete SOA with contract value, VOs, payment schedule, and summary</returns>
        Task<ServiceResponse<StatementOfAccountResponse>> GetStatementOfAccountAsync(Guid projectId);

        /// <summary>
        /// Get portfolio dashboard showing all projects with payment metrics
        /// </summary>
        /// <param name="userId">User ID for filtering (tenant-users see only assigned projects)</param>
        /// <param name="isAdmin">True if user is admin (sees all), false if tenant-user (sees only assigned)</param>
        /// <returns>Portfolio dashboard with project summaries</returns>
        Task<ServiceResponse<PortfolioDashboardResponse>> GetPortfolioDashboardAsync(Guid userId, bool isAdmin);

        /// <summary>
        /// Get detailed dashboard for a single project
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="userId">User ID for access control</param>
        /// <param name="isAdmin">True if user is admin</param>
        /// <returns>Project dashboard with collection, cashflow, and profit metrics</returns>
        Task<ServiceResponse<ProjectDashboardResponse>> GetProjectDashboardAsync(Guid projectId, Guid userId, bool isAdmin);

        /// <summary>
        /// Export portfolio dashboard to Excel
        /// </summary>
        /// <param name="userId">User ID for filtering (tenant-users see only assigned projects)</param>
        /// <param name="isAdmin">True if user is admin (sees all), false if tenant-user (sees only assigned)</param>
        /// <returns>Excel file as byte array</returns>
        Task<ServiceResponse<byte[]>> ExportPortfolioDashboardAsync(Guid userId, bool isAdmin);

        /// <summary>
        /// Export project dashboard to Excel
        /// </summary>
        /// <param name="projectId">Project ID</param>
        /// <param name="userId">User ID for access control</param>
        /// <param name="isAdmin">True if user is admin</param>
        /// <returns>Excel file as byte array</returns>
        Task<ServiceResponse<byte[]>> ExportProjectDashboardAsync(Guid projectId, Guid userId, bool isAdmin);
    }
}
