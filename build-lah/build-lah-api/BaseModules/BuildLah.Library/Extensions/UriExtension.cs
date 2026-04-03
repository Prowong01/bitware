using AngleSharp.Dom;
using Microsoft.AspNetCore.WebUtilities;
using System;
using System.Collections.Generic;
using System.Text;
using System.Web;

namespace BuildLah.Library.Extensions
{
    public static class UriExtension
    {
        public static string AddQueryString(this Uri uri, string name, string value)
        {
            var queryString = QueryHelpers.AddQueryString(uri.AbsoluteUri, name, value);
            return queryString;
        }

        public static string AddQueryString(this Uri uri, IDictionary<string, string> keyValuePairs)
        {
            var queryString = QueryHelpers.AddQueryString(uri.AbsoluteUri, keyValuePairs);
            return queryString;
        }
    }
}
