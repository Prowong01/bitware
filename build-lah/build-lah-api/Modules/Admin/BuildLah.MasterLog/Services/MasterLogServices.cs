using AutoMapper;
using BuildLah.MasterLog.Models;
using BuildLah.Data.Core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.MasterLog.Services
{
    public class MasterLogServices : IMasterLogService
    {
        private readonly IMasterUnitOfWork _masterUow;
        private readonly IMapper _mapper;

        public MasterLogServices(IMasterUnitOfWork masterUow, IMapper mapper)
        {
            _masterUow = masterUow;
            _mapper = mapper;
        }

        public IQueryable<Domains.MasterLog> GetAuditLogQueryable(bool readOnly)
        {
            return _masterUow.GetRepository<Domains.MasterLog>().Table(readOnly);
        }

        public async Task Log(CreateMasterLogRequest request)
        {
            var log = _mapper.Map<Domains.MasterLog>(request);
            await _masterUow.GetRepository<Domains.MasterLog>().InsertAsync(log);
        }

        public async Task Log(List<CreateMasterLogRequest> request)
        {
            var logs = _mapper.Map<List<Domains.MasterLog>>(request);
            await _masterUow.GetRepository<Domains.MasterLog>().InsertAsync(logs);
        }
    }
}
