using BuildLah.MasterLog.Enums;
using BuildLah.Data.Core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.MasterLog.Domains
{
    public class MasterLog : MasterEntityBase
    {
        public int Id { get; set; }
        public MasterModuleType MasterModuleType { get; set; }
        public MasterSubModule? MasterSubModuleType { get; set; }
        public string ModuleId { get; set; }
        public string Description { get; set; }
        public Guid CreatedBy { get; set; }
        public MasterAuditAction MasterAction { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
