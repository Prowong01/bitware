using BuildLah.MasterLog.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.MasterLog.Services
{
    public interface IMasterLogService
    {
        Task Log(CreateMasterLogRequest request);
        Task Log(List<CreateMasterLogRequest> request);
        IQueryable<Domains.MasterLog> GetAuditLogQueryable(bool readOnly);
    }
}
