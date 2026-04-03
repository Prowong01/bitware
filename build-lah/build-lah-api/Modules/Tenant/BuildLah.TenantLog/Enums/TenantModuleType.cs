using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.TenantLog.Enums
{
    public enum TenantModuleType
    {
        Inventory,
        Lead,
        Payment,
        Project,
        Tenant,
        ThirdParty,
    }

    public enum TenantSubModule
    {
        Category,
        Item,
        PaymentTerm,
        Quotation,
        Project,
        ProjectTimeline,
        ProjectAttachment,
    }
}
