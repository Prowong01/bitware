using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text;

namespace BuildLah.Library.Extensions
{
    public static class DateTimeExtension
    {
        /// <summary>
        /// Date converted to seconds since Unix epoch (Jan 1, 1970, midnight UTC).
        /// </summary>
        /// <param name="date">Date</param>
        /// <returns>Unix Epoch date</returns>
        public static long ToUnixEpochDate(this DateTime date)
          => (long)Math.Round((date.ToUniversalTime() - new DateTimeOffset(1970, 1, 1, 0, 0, 0, TimeSpan.Zero)).TotalSeconds);

        /// <summary>
        /// Get iso8601 format
        /// E.g 2020-01-17T10:20:30.0000000Z
        /// </summary>
        /// <param name="dt"></param>
        /// <returns></returns>
        public static string ToISO8601(this DateTimeOffset dt)
        {
            return dt.ToString("o");
        }

        /// <summary>
        /// Get iso8601 format
        /// E.g 2020-01-17T10:20:30.0000000Z
        /// </summary>
        /// <param name="dt"></param>
        /// <returns></returns>
        public static string ToISO8601(this DateTime dt)
        {
            return dt.ToString("o");
        }

        /// <summary>
        /// Get word on how many days until the end date
        /// E.g use to customise message like "15 days" until campaign launch
        /// </summary>
        /// <param name="value"></param>
        /// <param name="endDateTime"></param>
        /// <returns></returns>
        public static string ToDaysTil(this DateTime value, DateTime endDateTime)
        {
            var ts = new TimeSpan(endDateTime.Ticks - value.Ticks);
            var delta = ts.TotalSeconds;
            if (delta < 60)
            {
                return ts.Seconds == 1 ? "one second" : ts.Seconds + " seconds";
            }
            if (delta < 120)
            {
                return "a minute";
            }
            if (delta < 2700) // 45 * 60
            {
                return ts.Minutes + " minutes";
            }
            if (delta < 5400) // 90 * 60
            {
                return "an hour";
            }
            if (delta < 86400) // 24 * 60 * 60
            {
                return ts.Hours + " hours";
            }
            if (delta < 172800) // 48 * 60 * 60
            {
                return "yesterday";
            }
            if (delta < 2592000) // 30 * 24 * 60 * 60
            {
                return ts.Days + " days";
            }
            if (delta < 31104000) // 12 * 30 * 24 * 60 * 60
            {
                int months = Convert.ToInt32(Math.Floor((double)ts.Days / 30));
                return months <= 1 ? "one month" : months + " months";
            }
            var years = Convert.ToInt32(Math.Floor((double)ts.Days / 365));
            return years <= 1 ? "one year" : years + " years";
        }

        public static DateTime? FromISODateTime(this string isoString)
        {
            string[] format =
            {
                @"yyyy-MM-dd\THH:mm:ss.fff\Z",
                @"yyyy-MM-dd\THH:mm:ss.fffffff\Z",
                @"yyyy-MM-dd\THH:mm:ss\Z"
            };
            if (DateTime.TryParseExact(isoString, format, CultureInfo.InvariantCulture, DateTimeStyles.AdjustToUniversal, out DateTime utcDateTime))
            //if (DateTime.TryParse(isoString, CultureInfo.InvariantCulture, DateTimeStyles.AdjustToUniversal, out DateTime utcDateTime))
            {
                return utcDateTime;
            }
            else
            {
                return null;
            }
        }

        /// <summary>
        /// Get Timezone DateTime
        /// </summary>
        /// <param name="value">The datetime kind property must in utc</param>
        /// <param name="destinationTimeZoneInfo"></param>
        /// <returns></returns>
        public static DateTime ConvertToTimeZone(this DateTime value, TimeZoneInfo destinationTimeZoneInfo)
        {
            if(value.Kind == DateTimeKind.Unspecified)
            {
                value = DateTime.SpecifyKind(value, DateTimeKind.Utc);
            }
            // https://docs.microsoft.com/en-us/dotnet/api/system.timezoneinfo.converttime?view=net-5.0
            return DateTime.SpecifyKind(TimeZoneInfo.ConvertTime(value, destinationTimeZoneInfo), DateTimeKind.Unspecified);
        }

        /// <summary>
        /// Get UTC Date
        /// </summary>
        /// <param name="value"></param>
        /// <param name="sourceTimeZoneInfo"></param>
        /// <returns></returns>
        public static DateTime ConvertToUtc(this DateTime value, TimeZoneInfo sourceTimeZoneInfo)
        {
            return TimeZoneInfo.ConvertTimeToUtc(value, sourceTimeZoneInfo);
        }

        /// <summary>
        /// Get start of date timezone in UTC
        /// </summary>
        /// <param name="value"></param>
        /// <param name="destinationTimeZoneInfo"></param>
        /// <returns></returns>
        public static DateTime ConvertTimeZoneStartDateToUtc(this DateTime value, TimeZoneInfo destinationTimeZoneInfo)
        {
            return TimeZoneInfo.ConvertTimeToUtc(value.ConvertToTimeZone(destinationTimeZoneInfo).Date, destinationTimeZoneInfo);
        }

        /// <summary>
        /// Get end of date timezone in UTC
        /// </summary>
        /// <param name="value"></param>
        /// <param name="destinationTimeZoneInfo"></param>
        /// <returns></returns>
        public static DateTime ConvertTimeZoneEndDateToUtc(this DateTime value, TimeZoneInfo destinationTimeZoneInfo)
        {
            return TimeZoneInfo.ConvertTimeToUtc(value.ConvertToTimeZone(destinationTimeZoneInfo).Date, destinationTimeZoneInfo).ToEndOfDate();
        }

        /// <summary>
        /// Get end of date 
        /// </summary>
        /// <param name="value"></param>
        /// <returns></returns>
        public static DateTime ToEndOfDate(this DateTime value)
        {
            return value.AddDays(1);
        }
    }
}
