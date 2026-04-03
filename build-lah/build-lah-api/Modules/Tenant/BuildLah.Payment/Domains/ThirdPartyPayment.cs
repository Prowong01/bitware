using BuildLah.Data.Core;
using BuildLah.ThirdParty.Domains;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Payment.Domains
{
    public class ThirdPartyPayment : Payment
    {
        public VendorSupplier VendorSupplier { get; set; }
    }
}
