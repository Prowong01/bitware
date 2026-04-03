using BuildLah.Library.Core;
using Microsoft.Extensions.Logging;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using Utf8Json;

namespace BuildLah.Library.Helper
{
    public class HttpClientHelper
    {
        private static readonly Utf8JsonSerializer _jsonSerializer = new Utf8JsonSerializer();
        public static async Task<T> ReadStreamResponseAsync<T>(HttpResponseMessage httpResponse, ILogger _logger, IJsonFormatterResolver resolver, string mediaType = null)
        {
            try
            {
                _jsonSerializer.SetFormatterResolver(resolver);
                if (httpResponse.Content is object)
                {
                    if (mediaType != null && httpResponse.Content.Headers.ContentType.MediaType != mediaType)
                    {
                        _logger.LogError("HTTP Response media type was invalid and cannot be deserialised.");
                        return default;
                    }

                    using var responseStream = await httpResponse.Content.ReadAsStreamAsync();
                    // using utf8 have better performance
                    return await _jsonSerializer.DeserializeAsync<T>(responseStream);
                }
                else
                {
                    _logger.LogError("HTTP Content is not an object");
                    return default;
                }
            }
            catch (Exception ex)
            {
                _logger.LogError("HTTP Response fail deserialised. {0}", ex.Message);
                throw ex;
            }
        }

        /// <summary>
        /// Just structured and access DOM contents. Do not want to deserialize a JSON payload, 
        /// </summary>
        /// <typeparam name="JsonDocument"></typeparam>
        /// <param name="httpResponse"></param>
        /// <param name="mediaType"></param>
        /// <returns></returns>
        public static async Task<JsonElement?> ReadStreamResponseAsync(HttpResponseMessage httpResponse, ILogger _logger, string mediaType = null)
        {
            try
            {
                if (httpResponse.Content is object)
                {
                    if (mediaType != null && httpResponse.Content.Headers.ContentType.MediaType != mediaType)
                    {
                        _logger.LogError("HTTP Response media type was invalid and cannot be deserialised.");
                        return default;
                    }
                    // use stream better performance, reduce memory consumption
                    using var responseStream = await httpResponse.Content.ReadAsStreamAsync();
                    var options = new JsonDocumentOptions
                    {
                        AllowTrailingCommas = true
                    };

                    // Text Json example for dynamic json structure
                    using var document = await JsonDocument.ParseAsync(responseStream, options);
                    //copy of the (relevant) data using a JsonDocument instance that doesn't use pooled arrays. To avoid memory leak
                    var rootElement = document?.RootElement.Clone();
                    return rootElement;
                }
                else
                {
                    _logger.LogError("HTTP Content is not an object");
                    return default;
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "HTTP Response fail deserialised");
                return default;
            }
        }
    }
}
