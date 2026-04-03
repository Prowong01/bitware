using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Jwt.Models
{
    public static class JwtClaimIdentifiers
    {
        public const string Id = "id";
        public const string EmailToken = "emailToken";
        public const string ResetPasswordToken = "resetPasswordToken";
        public const string DeviceNo = "deviceNo";
        public const string Rol = "rol";
        public const string Roles = "roles";
        public const string Jti = "jti";
        public const string Issuer = "iss";
        public const string Expiration = "exp";
        public const string TenantId = "tenantid";
        public const string FullName = "fullName";
    }
}
