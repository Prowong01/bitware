using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Subscription.Services
{
    public interface ITenantResolver
    {
        Task<string> GetConnectionString(string tenantId);
    }
}
