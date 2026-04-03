using BuildLah.Subscription.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Authentication.Dtos
{
    public class CheckRegisterStatusResponse
    {
        public PreSubscriptionStatus Status { get; set; }
        public TenantLoginResponse? TenantLoginResponse { get; set; }
    }
}
