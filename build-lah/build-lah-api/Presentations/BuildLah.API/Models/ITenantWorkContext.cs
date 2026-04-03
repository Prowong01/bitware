using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace BuildLah.Api.Models
{
    public interface ITenantWorkContext
    {
        string GetCurrentTenantId();
        string GetCurrentUserFullName();
        string GetCurrentUserId();
        string GetCurrentDeviceNo();
        string GetCurrentJti();
        IList<string> GetRoles();
        bool IsOwner(string id, out string currentUserId);
        string GetEmailToken();
        Task<bool> IsEmailOwner(string email);
        string GetResetToken();
    }
}
