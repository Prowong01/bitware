using BuildLah.TenantLog.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.TenantLog.Models
{
    public class CreateTenantLogRequest
    {
        public TenantModuleType TenantModuleType { get; set; }
        public TenantAuditAction TenantAction { get; set; }
        public string Description { get; set; }
        public Guid CreatedBy { get; set; }
        public string ModuleId { get; set; }
        public TenantSubModule? SubModule { get; set; }
    }
}
