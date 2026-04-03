using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using BuildLah.Commons;
using BuildLah.Project.Dtos;

namespace BuildLah.Project.Services
{
    public interface IPaymentTermService
    {
        Task<ServiceResponse<PaymentTermResponse>> CreatePaymentTermAsync(CreatePaymentTermRequest request);
        Task<ServiceResponse<PaymentTermResponse>> GetPaymentTermByIdAsync(Guid id);
        Task<ServiceResponse<PaymentTermResponse>> UpdatePaymentTermAsync(Guid id, UpdatePaymentTermRequest request);
        Task<ServiceResponse<bool>> DeletePaymentTermAsync(Guid id);
        Task<ServiceResponse<PaymentTermResponse>> DuplicatePaymentTermAsync(Guid id);
        Task<ServiceResponse<List<PaymentTermResponse>>> GetAllPaymentTermsAsync();
    }
}
