using PhoneNumbers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Library.Helper
{
    public static class PhoneNumberHelper
    {
        public static bool IsSupportedCountryCode(string countryCode)
        {
            var phoneNumberUtil = PhoneNumberUtil.GetInstance();
            return phoneNumberUtil.GetSupportedRegions().Contains(countryCode);
        }

        public static bool IsValidPhoneNumber(string number, string countryCode)
        {
            try
            {
                var phoneNumberUtil = PhoneNumberUtil.GetInstance();
                var phoneNumber = phoneNumberUtil.Parse(number, countryCode);

                return phoneNumberUtil.IsValidNumberForRegion(phoneNumber, countryCode);
            } 
            catch (NumberParseException)
            {
                return false;
            }
        }

        public static bool IsValidMobileNumber(string number, string countryCode)
        {
            try
            {
                var phoneNumberUtil = PhoneNumberUtil.GetInstance();
                var phoneNumber = phoneNumberUtil.Parse(number, countryCode);
                var phoneNumberType = phoneNumberUtil.GetNumberType(phoneNumber);

                return phoneNumberType == PhoneNumberType.MOBILE
                    && phoneNumberUtil.IsValidNumberForRegion(phoneNumber, countryCode);
            }
            catch (NumberParseException)
            {
                return false;
            }
        }

        public static string FormatPhoneNumber(string number, string countryCode)
        {
            try
            {
                var phoneNumberUtil = PhoneNumberUtil.GetInstance();
                var phoneNumber = phoneNumberUtil.Parse(number, countryCode);

                return phoneNumberUtil.Format(phoneNumber, PhoneNumberFormat.E164);
            } 
            catch (NumberParseException)
            {
                return number;
            }
        }
    }
}
