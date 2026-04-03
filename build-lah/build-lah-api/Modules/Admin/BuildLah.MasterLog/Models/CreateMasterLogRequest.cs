using BuildLah.MasterLog.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.MasterLog.Models
{
    public class CreateMasterLogRequest
    {
        public MasterModuleType MasterModuleType { get; set; }
        public MasterAuditAction MasterAction { get; set; }
        public string Description { get; set; }
        public Guid CreatedBy { get; set; }
        public string ModuleId { get; set; }
        public MasterSubModule? SubModule { get; set; }
    }
}
