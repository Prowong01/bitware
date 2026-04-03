using BuildLah.Data.Core;
using BuildLah.TenantLog.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.TenantLog.Domains
{
    public class TenantLog : TenantEntityBase
    {
        public int Id { get; set; }
        public TenantModuleType TenantModuleType { get; set; }
        public TenantSubModule? TenantSubModule { get; set; }
        public string ModuleId { get; set; }
        public string Description { get; set; }
        public Guid CreatedBy { get; set; }
        public TenantAuditAction TenantAction { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
