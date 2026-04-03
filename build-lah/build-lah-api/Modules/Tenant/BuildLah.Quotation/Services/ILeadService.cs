using BuildLah.Commons;
using BuildLah.Lead.Models;
using BuildLah.Library.Core;

namespace BuildLah.Lead.Services
{
    public interface ILeadService
    {
        Task<ServiceResponse<CreateLeadResponse>> CreateLeadAsync(CreateLeadRequest request);
        Task<ServiceResponse<GetLeadResponse>> UpdateLeadAsync(UpdateLeadRequest request);
        Task<ServiceResponse<bool>> DeleteLeadAsync(Guid leadId);
        Task<ServiceResponse<PagedList<GetLeadsResponse>>> GetLeadsAsync(GetLeadsRequest request);
        Task<ServiceResponse<List<GetLeadsResponse>>> GetAllActiveLeadsAsync();
        Task<ServiceResponse<GetLeadResponse>> GetLeadByIdAsync(Guid leadId);
        Task<ServiceResponse<byte[]>> ExportLeadsAsync(GetLeadsRequest request);
        Task<ServiceResponse<PagedList<GetLeadActivitiesResponse>>> GetLeadActivitiesAsync(GetLeadActivitiesRequest request);
        Task<ServiceResponse<CreateLeadActivityResponse>> CreateLeadActivityAsync(Guid leadId, CreateLeadActivityRequest request);
        Task<ServiceResponse<GetLeadActivityResponse>> GetLeadActivityByIdAsync(Guid leadActivityId);
        Task<ServiceResponse<UpdateLeadActivityResponse>> UpdateLeadActivityAsync(UpdateLeadActivityRequest request);
        Task<ServiceResponse<bool>> DeleteLeadActivityAsync(Guid leadActivityId);
        Task<ServiceResponse<TransferLeadResponse>> TransferLeadAsync(Guid leadId, TransferLeadRequest request);
    }
}