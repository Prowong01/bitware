using BuildLah.AzureDatabaseService.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Authentication.Dtos
{
    public class TenantRegisterResponse
    {
        public string TenantId { get; set; }
        public string VerificationToken { get; set; }
    }
}
