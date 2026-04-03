using Microsoft.Extensions.Logging;
using System;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;

namespace BuildLah.Library.Handles
{
    public class HttpClientLoggingHandler : DelegatingHandler
    {
        /// <summary>
        /// Enable detail full logging.
        /// Default httpclient already consist of default logging. If not necessary DO NOT enable full logging.
        /// </summary>
        public bool IsFullLogging { get; set; }
        private readonly ILogger<HttpClientLoggingHandler> _logger;
        public HttpClientLoggingHandler(ILogger<HttpClientLoggingHandler> logger) : base()
        {
            _logger = logger;
        }

        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            HttpResponseMessage response = null;
            bool isTimeout = false;
            var requestDateUtc = DateTime.UtcNow;
            var requestHeaders = request.Headers.ToDictionary(h => h.Key, h => h.Value);

            try
            {
                response = await base.SendAsync(request, cancellationToken);
            }
            catch (TaskCanceledException)
            {
                //if the re-trown exception is unhandled, the finally never executes. outer layer much try-catch
                isTimeout = true;
                throw;
            }
            finally
            {
                // Unless necessary then do not try to read twice
                if (IsFullLogging)
                {
                    var log = new TempLog
                    {
                        Url = request.RequestUri.AbsoluteUri,
                        HttpMethod = request.Method.Method,
                        RequestAt = requestDateUtc,
                        Headers = requestHeaders.Count > 0 ? JsonSerializer.Serialize(requestHeaders) : null,
                        Body = request.Content == null ? null : await request.Content.ReadAsStringAsync(),
                        StatusCode = response?.StatusCode,
                        ReasonPhrase = response?.ReasonPhrase,
                        Response = response?.Content == null ? null : await response.Content.ReadAsStringAsync(),
                        ResponseAt = DateTime.UtcNow,
                    };

                    if (isTimeout)
                    {
                        _logger.LogWarning($"HttpClient API: TIMEOUT {JsonSerializer.Serialize(log)}");
                    }
                    else
                    {
                        _logger.LogInformation($"HttpClient API: {JsonSerializer.Serialize(log)}");
                    }
                }
            }

            return response;
        }
        private class TempLog
        {
            public string Url { get; set; }
            public string HttpMethod { get; set; }
            public DateTime RequestAt { get; set; }
            public string Headers { get; set; }
            public string Body { get; set; }
            public HttpStatusCode? StatusCode { get; set; }
            public string ReasonPhrase { get; set; }
            public string Response { get; set; }
            public DateTime ResponseAt { get; set; }
        }
    }
}
