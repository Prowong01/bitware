using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Jwt.Models
{
    public class TenantJwtSettings
    {
        /// <summary>
        /// 4.1.1.  "iss" (Issuer) Claim - The "iss" (issuer) claim identifies the principal that issued the JWT.
        /// </summary>
        public string Issuer { get; set; }

        /// <summary>
        /// 4.1.2.  "sub" (Subject) Claim - The "sub" (subject) claim identifies the principal that is the subject of the JWT.
        /// </summary>
        public string Subject { get; set; }

        /// <summary>
        /// 4.1.3.  "aud" (Audience) Claim - The "aud" (audience) claim identifies the recipients that the JWT is intended for.
        /// </summary>
        public string Audience { get; set; }

        /// <summary>
        /// 4.1.4.  "exp" (Expiration Time) Claim - The "exp" (expiration time) claim identifies the expiration time on or after which the JWT MUST NOT be accepted for processing.
        /// </summary>
        public DateTime Expiration => IssuedAt.AddSeconds(ValidDurationInSecond);

        public DateTime RefreshTokenExpiration => IssuedAt.AddSeconds(RefreshTokenValidDurationInSecond);

        /// <summary>
        /// 4.1.5.  "nbf" (Not Before) Claim - The "nbf" (not before) claim identifies the time before which the JWT MUST NOT be accepted for processing.
        /// </summary>
        public DateTime NotBefore => DateTime.UtcNow;

        /// <summary>
        /// 4.1.6.  "iat" (Issued At) Claim - The "iat" (issued at) claim identifies the time at which the JWT was issued.
        /// </summary>
        public DateTime IssuedAt => DateTime.UtcNow;

        /// <summary>
        /// Gets or sets the token valid duration in second(s)
        /// </summary>
        public int ValidDurationInSecond { get; set; }

        /// <summary>
        /// Gets or sets the token valid duration in second(s)
        /// </summary>
        public int RefreshTokenValidDurationInSecond { get; set; }

        /// <summary>
        /// "jti" (JWT ID) Claim (default ID is a GUID)
        /// </summary>
        public Func<Task<string>> JtiGenerator =>
          () => Task.FromResult(Guid.NewGuid().ToString());

        /// <summary>
        /// Gets or sets the secret key. If using HS256 (HMAC with SHA-256) symmetric algorithm
        /// </summary>
        public string SecretKey { get; set; }

        /// <summary>
        /// Gets or sets the public key. If using RS256 (RSA Signature with SHA-256) asymmetric algorithm
        /// </summary>
        public string PublicKey { get; set; }

        /// <summary>
        /// Gets or sets the private key. If using RS256 (RSA Signature with SHA-256) asymmetric algorithm
        /// </summary>
        public string PrivateKey { get; set; }
    }
}
