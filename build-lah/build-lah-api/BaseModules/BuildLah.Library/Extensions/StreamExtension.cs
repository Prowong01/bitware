using System;
using System.Collections.Generic;
using System.IO;
using System.Text;

namespace BuildLah.Library.Extensions
{
    public static class StreamExtension
    {
        /// <summary>
        /// Convert stream to base64.
        /// [Warning]: Only use for small stream size as it will buffered into memory
        /// </summary>
        /// <param name="stream"></param>
        /// <returns></returns>
        public static string ConvertToBase64(this Stream stream)
        {
            byte[] bytes;
            using (var memoryStream = new MemoryStream())
            {
                stream.CopyTo(memoryStream);
                bytes = memoryStream.ToArray();
            }

            string base64 = Convert.ToBase64String(bytes);
            return base64;
        }
    }
}
