using BuildLah.Data.Core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.EfCore
{
    public interface ITenantProvisioningService
    {
        Task CreateTenantDatabaseAsync(string tenantId);
    }
}
