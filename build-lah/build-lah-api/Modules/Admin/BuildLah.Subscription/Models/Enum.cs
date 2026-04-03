using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Subscription.Models
{
    public enum BillingStatus
    {
        Success = 1,
        Failed = 2
    }

    public enum PreSubscriptionStatus
    {
        New = 1,
        RegistrationStarted = 2,
        CreatingDatabase = 3,
        SettingUpUser = 4,
        FinalizingRegistration = 5,
        Completed = 6,
        Failed = 7
    }

    public enum SubscriptionStatus
    {
        Active = 1,
        Inactive = 2,
    }
}
