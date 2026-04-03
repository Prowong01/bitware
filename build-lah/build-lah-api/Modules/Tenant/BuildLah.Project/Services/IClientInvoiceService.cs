using System;
using System.Threading.Tasks;
using BuildLah.Commons;
using BuildLah.Library.Core;
using BuildLah.Project.Dtos;

namespace BuildLah.Project.Services
{
    public interface IClientInvoiceService
    {
        Task<ServiceResponse<ClientInvoiceResponse>> GetClientInvoiceByIdAsync(Guid id);
        Task<ServiceResponse<PagedList<ClientInvoiceListingResponse>>> GetClientInvoiceListingByProjectAsync(Guid projectId, GetClientInvoicesRequest request);
        Task<ServiceResponse<ClientInvoiceResponse>> UpdateDraftInvoiceAsync(Guid id, UpdateClientInvoiceRequest request);
        Task<ServiceResponse<ClientInvoiceResponse>> IssueInvoiceAsync(Guid id);
        Task<ServiceResponse<ClientInvoiceResponse>> VoidInvoiceAsync(Guid id, VoidInvoiceRequest request);
        Task<ServiceResponse<NextInvoiceStageResponse>> GetNextInvoiceStageAsync(Guid projectId);
        Task<ServiceResponse<ClientInvoiceResponse>> CreateClientInvoiceAsync(Guid projectId, CreateClientInvoiceRequest request);
        Task<ServiceResponse<ClientInvoiceResponse>> GetCurrentActiveInvoiceAsync(Guid projectId);
    }
}
