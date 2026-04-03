using BuildLah.Library.Extensions;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace BuildLah.Library.Helper
{
    public static class RegexHelper
    {
        public static string CensorPassword(string words)
        {
            if (!words.IsBlank())
            {
                if (words.Contains("password", StringComparison.CurrentCultureIgnoreCase))
                {
                    // Clean up all the newline and empty space before match. different browser or postman send body pattern is different.
                    // Regex fail to match it.
                    string cleaned = Regex.Replace(words, @"\s+", string.Empty);
                    //var pattern = "\"(.*?)\""; // match any between double quote "xx"
                    var pattern = "\"(password)\":\"(.*?)\""; // match pattern "password":"xxxx"
                    var matches = Regex.Matches(cleaned, pattern);
                    foreach (Match m in matches)
                    {
                        var matchString = m.Value.Replace(m.Groups[2].ToString(), "***");// replace password to *
                        words = cleaned.Replace(m.Value, matchString);
                    }
                }
            }
            return words;
        }

        /// <summary>
        /// Validate phone number format:
        /// +60 x-xxx xxxx,
        /// +60 x-xxxx xxxx,
        /// +60 xx-xxx xxx,
        /// +60 xx-xxx xxxx,
        /// +60 xx-xxxx xxxx
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        public static bool IsValidPhoneNumber(string input)
        {
            if (input.IsBlank())
                return false;

            return Regex.Match(input, @"^(\+?6?0)[0-9]{8,10}$").Success;
        }

        /// <summary>
        /// Validate mobile number format:
        /// +60 xx-xxx xxxx,
        /// +60 xx-xxxx xxxx
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        public static bool IsValidMobileNumber(string input)
        {
            if (input.IsBlank())
                return false;

            return Regex.Match(input, @"^(\+?6?01)[0-9]{8,9}$").Success;
        }

        /// <summary>
        /// Validate and format phone number:
        /// +60 x-xxx xxxx,
        /// +60 x-xxxx xxxx,
        /// +60 xx-xxx xxx,
        /// +60 xx-xxx xxxx,
        /// +60 xx-xxxx xxxx
        /// </summary>
        /// <param name="input"></param>
        /// <param name="result"></param>
        /// <returns></returns>
        public static bool TryFormatPhoneNumber(string input, out string result)
        {
            result = null;

            if (!IsValidPhoneNumber(input))
                return false;

            result = input.TrimStart('+').Trim();

            if (result[0] != '6')
                result = $"6{result}";

            return true;
        }

        /// <summary>
        /// Format phone number:
        /// +60 x-xxx xxxx,
        /// +60 x-xxxx xxxx,
        /// +60 xx-xxx xxx,
        /// +60 xx-xxx xxxx,
        /// +60 xx-xxxx xxxx
        /// </summary>
        /// <param name="input"></param>
        /// <returns></returns>
        public static string FormatPhoneNumber(string input)
        {
            var result = input.TrimStart('+').Trim();

            if (result[0] != '6')
                result = $"6{result}";

            return result;
        }

        public static bool IsNumeric(string input)
        {
            return Regex.Match(input, @"^[0-9]*$").Success;
        }
    }
}
