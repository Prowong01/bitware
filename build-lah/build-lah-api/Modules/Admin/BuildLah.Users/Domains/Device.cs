using BuildLah.BaseDevice.Domains;
using BuildLah.Data.Core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.User.Domains
{
    public class Device : BaseDevice.Domains.BaseDevice, IMasterDeleteEntity
    {
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}
