using BuildLah.Library.Helper;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using System;
using System.IO;
using System.Text;
using System.Threading.Tasks;


namespace BuildLah.Library.Middlewares
{
    public class RequestLoggingMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger _logger;
        private const string SWAGGERUIPAGE = "index.html";
        private const string SWAGGERJSON = "swagger.json";
        private const string HEALTH = "health";
        public RequestLoggingMiddleware(RequestDelegate next, ILogger<RequestLoggingMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task Invoke(HttpContext context)
        {
            //First, get the incoming request
            string requestSeqNo = Guid.NewGuid().ToString("n");
            DateTime invokeUtcDateTime = DateTime.UtcNow;
            string requestUrl = $"{context.Request.Scheme}://{context.Request.Host}{context.Request.Path}{context.Request.QueryString.ToUriComponent()}";

            // Avoid to log swagger information while populating the swagger ui. Request and response data is too big will cause issue when store into azure table storage
            // Avoid logging not useful get health api on tracking server heartbeat information
            if (!(requestUrl.Contains(SWAGGERUIPAGE) || requestUrl.Contains(SWAGGERJSON) || requestUrl.Contains(HEALTH)))
            {
                var request = await FormatRequest(context.Request, requestUrl, requestSeqNo);
                _logger.LogWarning(request);

                //Copy a pointer to the original response body stream
                var originalBodyStream = context.Response.Body;

                //Create a new memory stream...
                using (var responseBody = new MemoryStream())
                {
                    //...and use that for the temporary response body
                    context.Response.Body = responseBody;

                    //Continue down the Middleware pipeline, eventually returning to this class
                    await _next(context);

                    //Format the response from the server
                    var response = await FormatResponse(context.Response, requestUrl, requestSeqNo, invokeUtcDateTime);
                    _logger.LogWarning(response);

                    //Copy the contents of the new memory stream (which contains the response) to the original stream, which is then returned to the client.
                    await responseBody.CopyToAsync(originalBodyStream);
                }
            }
            else
            {
                await _next(context);
            }
        }

        private async Task<string> FormatRequest(HttpRequest request, string requestUrl, string requestSeqNo)
        {
            //This line allows us to set the reader for the request back at the beginning of its stream.
            request.EnableBuffering();

            //We now need to read the request stream.  First, we create a new byte[] with the same length as the request stream...
            var buffer = new byte[Convert.ToInt32(request.ContentLength)];

            //...Then we copy the entire request stream into the new buffer.
            await request.Body.ReadAsync(buffer, 0, buffer.Length);

            //We convert the byte[] into a string using UTF8 encoding...
            var bodyAsText = Encoding.UTF8.GetString(buffer);
            bodyAsText = RegexHelper.CensorPassword(bodyAsText);
            //..and finally, assign the read body back to the request body, which is allowed because of EnableRewind()
            //request.Body = body;

            request.Body.Position = 0;

            using (var sw = new StringWriter())
            {
                sw.WriteLine($"WebAPI REQ: {requestUrl}");
                sw.WriteLine($"SEQ: {requestSeqNo}");
                sw.WriteLine($"HTTP REQ Method: {request.Method}");
                sw.WriteLine("REQ Headers:");

                foreach (var header in request.Headers)
                    sw.WriteLine(header.Key + ": " + header.Value);

                sw.WriteLine("REQ Body:");

                if (request.ContentType != null && request.ContentType.ToLower().Contains("multipart/form-data"))
                    sw.WriteLine("<MimeMultipartContent>");
                else
                    sw.WriteLine(bodyAsText);

                return sw.ToString();
            }
        }

        private async Task<string> FormatResponse(HttpResponse response, string requestUrl, string requestSeqNo, DateTime invokeUtcDateTime)
        {
            //We need to read the response stream from the beginning...
            response.Body.Seek(0, SeekOrigin.Begin);

            //...and copy it into a string
            string text = await new StreamReader(response.Body).ReadToEndAsync();

            //We need to reset the reader for the response so that the client can read it.
            response.Body.Seek(0, SeekOrigin.Begin);

            //Return the string for the response, including the status code (e.g. 200, 404, 401, etc.)
            var duration = DateTime.UtcNow.Subtract(invokeUtcDateTime);

            using (var sw = new StringWriter())
            {
                sw.WriteLine(string.Format("WebAPI RESP: {0}", requestUrl));
                sw.WriteLine(string.Format("SEQ: {0}", requestSeqNo));
                sw.WriteLine(string.Format("HTTP RESP Code: {0}", response.StatusCode));
                sw.WriteLine(string.Format("Duration: {0}", duration.TotalMilliseconds));

                sw.WriteLine("RESP Body:");
                sw.WriteLine(text);

                return sw.ToString();
            }
        }
    }
}
