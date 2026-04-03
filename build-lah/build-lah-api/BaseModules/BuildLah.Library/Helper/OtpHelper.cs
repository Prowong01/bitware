using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Library.Helper
{
    public static class OtpHelper
    {
        public static string GenerateOtp()
        {
            Random random = new Random();
            int otp = random.Next(000000, 999999); // Generate a 6-digit OTP
            return otp.ToString("D6");
        }
    }
}
