using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.TenantLog.Services
{
    public interface ITenantLogService
    {
        Task Log(Models.CreateTenantLogRequest request);
        Task Log(List<Models.CreateTenantLogRequest> request);
        IQueryable<Domains.TenantLog> GetAuditLogQueryable(bool readOnly);
    }
}
