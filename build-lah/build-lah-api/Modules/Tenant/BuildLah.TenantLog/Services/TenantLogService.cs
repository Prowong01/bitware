using AutoMapper;
using BuildLah.Data.Core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.TenantLog.Services
{
    public class TenantLogService : ITenantLogService
    {
        private readonly ITenantUnitOfWork _tenantUow;
        private readonly IMapper _mapper;

        public TenantLogService(ITenantUnitOfWork tenantUow, IMapper mapper)
        {
            _tenantUow = tenantUow;
            _mapper = mapper;
        }
        public IQueryable<Domains.TenantLog> GetAuditLogQueryable(bool readOnly)
        {
            return _tenantUow.GetRepository<Domains.TenantLog>().Table(readOnly);
        }
        public async Task Log(Models.CreateTenantLogRequest request)
        {
            var log = _mapper.Map<Domains.TenantLog>(request);
            await _tenantUow.GetRepository<Domains.TenantLog>().InsertAsync(log);
        }
        public async Task Log(List<Models.CreateTenantLogRequest> request)
        {
            var logs = _mapper.Map<List<Domains.TenantLog>>(request);
            await _tenantUow.GetRepository<Domains.TenantLog>().InsertAsync(logs);
        }
    }   
}
