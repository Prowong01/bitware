using BuildLah.BaseUser.Domains;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using BuildLah.Data.Core;

namespace BuildLah.User.Domains
{
    public class User : BaseUser.Domains.BaseUser, IMasterDeleteEntity
    {
    }
}
