using BuildLah.Commons;
using BuildLah.Subscription.Domains;
using BuildLah.Subscription.Dtos;
using BuildLah.Subscription.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Subscription.Services
{
    public interface ISubscriptionService
    {
        Task<ServiceResponse<bool>> DeactivateSubscriptionAsync(string tenantId);
        Task<ServiceResponse<bool>> ReactivateSubscriptionAsync(string tenantId);
        Task<PreSubscription> CreatePreSubscriptionAsync(CreatePreSubscriptionRequest dto);
        Task<bool> CreateSubscriptionAsync(PreSubscription preSubscription);
        Task DeleteSubscriptionAsync();
        Task DeletePreSubscriptionAsync();
        Task<ServiceResponse<bool>> RenewSubscriptionAsync(string tenantId);
    }
}
