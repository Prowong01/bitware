using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http.Headers;
using System.Text;
using System.Threading.Tasks;
using Utf8Json;
using Utf8Json.Resolvers;

namespace BuildLah.Library.Core
{
    public class Utf8JsonSerializer
    {
        private IJsonFormatterResolver _resolver;
        private const string JSONTYPE = "application/json";
        public Utf8JsonSerializer()
        {
            // based on the client response.default response is camelcase
            _resolver = StandardResolver.AllowPrivateExcludeNullCamelCase;
        }

        public void SetFormatterResolver(IJsonFormatterResolver resolver)
        {
            if (resolver != null)
            {
                _resolver = resolver;
            }
        }

        public void Serialize<T>(T response, Stream responseStream)
        {
            JsonSerializer.Serialize<T>(responseStream, response, _resolver);
        }

        public T Deserialize<T>(Stream requestStream)
        {
            return JsonSerializer.Deserialize<T>(requestStream);
        }

        public Task SerializeAsync<T>(T response, Stream responseStream)
        {
            return JsonSerializer.SerializeAsync<T>(responseStream, response, _resolver);
        }

        public Task<T> DeserializeAsync<T>(Stream requestStream)
        {
            return JsonSerializer.DeserializeAsync<T>(requestStream);
        }

        public void Serialize<T>(T response, Stream responseStream, IJsonFormatterResolver resolver)
        {
            JsonSerializer.Serialize<T>(responseStream, response, resolver);
        }

        public T Deserialize<T>(Stream requestStream, IJsonFormatterResolver resolver)
        {
            return JsonSerializer.Deserialize<T>(requestStream, resolver);
        }

        public Task SerializeAsync<T>(T response, Stream responseStream, IJsonFormatterResolver resolver)
        {
            return JsonSerializer.SerializeAsync<T>(responseStream, response, resolver);
        }

        public Task<T> DeserializeAsync<T>(Stream requestStream, IJsonFormatterResolver resolver)
        {
            return JsonSerializer.DeserializeAsync<T>(requestStream, resolver);
        }

        public async Task<HttpContent> CreateHttpJsonContentAsync(object content)
        {
            HttpContent httpContent = null;

            if (content != null)
            {
                var ms = new MemoryStream();
                await SerializeAsync(content, ms);
                ms.Seek(0, SeekOrigin.Begin);
                httpContent = new StreamContent(ms);
                httpContent.Headers.ContentType = new MediaTypeHeaderValue(JSONTYPE)
                {
                    CharSet = Encoding.UTF8.WebName
                };
                // required due to https://github.com/dotnet/aspnetcore/issues/18463
                httpContent.Headers.ContentLength = httpContent.Headers.ContentLength;
            }
            return httpContent;
        }
    }
}
