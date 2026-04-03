using Microsoft.AspNetCore.WebUtilities;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;

namespace BuildLah.Library.Extensions
{
    /// <summary>
    /// Extension methods for String class.
    /// </summary>
    public static class StringExtension
    {
        public static readonly Regex Is4Octet = new Regex(@"[0-9]{1,3}\\.[0-9]{1,3}\\.[0-9]{1,3}\\.[0-9]{1,3}", RegexOptions.Compiled);
        public static readonly Regex IsDigit = new Regex(@"^\d+$", RegexOptions.Compiled);
        // Default fluent validation allow plus (+) sign
        public static readonly Regex EmailNotAllowPlus = new Regex(@"^([\w\.\-]+)@([\w\-]+)((\.(\w){2,3})+)$", RegexOptions.Compiled);
        // white space, em-dash, en-dash, underscore
        private static readonly Regex WordDelimiters = new Regex(@"[\s—–_]", RegexOptions.Compiled);
        // characters that are not valid
        private static readonly Regex InvalidChars = new Regex(@"[^a-z0-9\-]", RegexOptions.Compiled);
        // multiple hyphens
        private static readonly Regex MultipleHyphens = new Regex(@"-{2,}", RegexOptions.Compiled);

        /// <summary>
        /// Indicates whether this string is null or an string.Empty string (remove all leading and trailing white-space characters).
        /// </summary>
        public static bool IsBlank(this string source)
        {
            return (source == null) || (source.Trim() == string.Empty);
        }

        public static T ToEnum<T>(this string value)
        {
            return (T)Enum.Parse(typeof(T), value, true);
        }
        public static bool IsValidHttpsUrl(this string url)
        {
            return Uri.TryCreate(url, UriKind.Absolute, out Uri uriResult)
                && uriResult.Scheme == Uri.UriSchemeHttps;
        }

        public static bool IsValidHttpUrl(this string url)
        {
            return Uri.TryCreate(url, UriKind.Absolute, out Uri uriResult)
                && (uriResult.Scheme == Uri.UriSchemeHttp || uriResult.Scheme == Uri.UriSchemeHttps);
        }


        public static Boolean IsValidIp(this string ip)
        {
            if (!Is4Octet.IsMatch(ip))
                return false;
            
            var ips = ip.Split('.');
            if (ips.Length == 4 || ips.Length == 6)
            {
                return Int32.Parse(ips[0]) < 256 && System.Int32.Parse(ips[1]) < 256
                       & Int32.Parse(ips[2]) < 256 & System.Int32.Parse(ips[3]) < 256;
            }
            return false;
        }
        public static string AddQueryString(this string relativePath, string name, string value)
        {
            var queryString = QueryHelpers.AddQueryString(relativePath, name, value);
            return queryString;
        }
        public static string AddQueryString(this string relativePath, IDictionary<string, string> keyValuePairs)
        {
            var queryString = QueryHelpers.AddQueryString(relativePath, keyValuePairs);
            return queryString;
        }

        public static bool IsAlphaNumeric(this string source)
        {
            if (Regex.IsMatch(source, "^(?=.*\\d)(?=.*[A-Za-z])[A-Za-z0-9]{1,10}$"))
            {
                return true;
            }
            return false;
        }
        public static bool IsIcFormat(this string icNo)
        {
            if (icNo.Length == 12 && icNo.All(char.IsDigit))
            {
                return true;
            }
            return false;
        }
        public static bool IsPassportFormat(this string passportNo)
        {
            // Passport max 9 alphanumeric
            if (passportNo.Length > 6 && passportNo.Length <= 9 && passportNo.IsAlphaNumeric())
            {
                return true;
            }
            return false;
        }

        public static string ToCamelCase(this string s)
        {
            var x = s.Replace("_", "").Replace(" ", "");

            if (x.Length == 0) 
                return "null";

            x = Regex.Replace(x, "([A-Z])([A-Z]+)($|[A-Z])",
                m => m.Groups[1].Value + m.Groups[2].Value.ToLower() + m.Groups[3].Value);
            return char.ToLower(x[0]) + x.Substring(1);
        }

        public static bool IsEmailNoPlusSign(this string value)
        {
            return EmailNotAllowPlus.IsMatch(value);
        }

        public static bool IsNumeric(this string phrase)
        {
            return IsDigit.IsMatch(phrase);
        }
        public static Guid ToGuid(this string value)
        {
            Guid.TryParse(value, out Guid result);
            return result;
        }
        public static string ReturnDashIfNotExist(this string value)
        {
            if (string.IsNullOrEmpty(value))
                return "-";

            return value;
        }

        public static string ToSlugUrl(this string value)
        {
            // convert to lower case
            value = value.ToLowerInvariant();

            // remove diacritics (accents)
            value = value.RemoveDiacritics();

            // ensure all word delimiters are hyphens
            value = WordDelimiters.Replace(value, "-");

            // strip out invalid characters
            value = InvalidChars.Replace(value, "");

            // replace multiple hyphens (-) with a single hyphen
            value = MultipleHyphens.Replace(value, "-");

            // trim hyphens (-) from ends
            return value.Trim('-');
        }

        /// <summary>
        /// See: http://www.siao2.com/2007/05/14/2629747.aspx
        /// </summary>
        /// <param name="stIn"></param>
        /// <returns></returns>
        public static string RemoveDiacritics(this string stIn)
        {
            string stFormD = stIn.Normalize(NormalizationForm.FormD);
            StringBuilder sb = new StringBuilder();

            for (int ich = 0; ich < stFormD.Length; ich++)
            {
                UnicodeCategory uc = CharUnicodeInfo.GetUnicodeCategory(stFormD[ich]);
                if (uc != UnicodeCategory.NonSpacingMark)
                {
                    sb.Append(stFormD[ich]);
                }
            }

            return (sb.ToString().Normalize(NormalizationForm.FormC));
        }

        public static bool TryDeserializeObject<T>(this string value, out T result)
        {
            return TryDeserializeObject(value, out result, out Exception ex);
        }

        public static bool TryDeserializeObject<T>(this string value, out T result, out Exception ex)
        {
            result = default;
            ex = null;

            try
            {
                result = JsonConvert.DeserializeObject<T>(value);

                return true;
            }
            catch (Exception e)
            {
                ex = e;
                return false;
            }
        }

        /// <summary>
        /// Remove whitespace in a strng
        /// Source: https://stackoverflow.com/a/30732794/582061
        /// </summary>
        public static string RemoveWhitespace(this string str)
        {
            return string.Join("", str.Split(default(string[]), StringSplitOptions.RemoveEmptyEntries));
        }
    }
}
