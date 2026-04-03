using System;
using System.Collections.Generic;
using System.Text;
using Microsoft.AspNetCore.Http;

namespace BuildLah.Library.Extensions
{
    public static class IFormFileExtension
    {
        public static bool IsImage(this IFormFile file)
        {
            return file.ContentType.Contains("image");
        }

        public static bool IsPDF(this IFormFile file)
        {
            return file.ContentType.Contains("pdf");
        }

        public static bool IsValidFile(this IFormFile file)
        {
            return file != null && file.Length > 0;
        }
    }
}
