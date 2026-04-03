using DotLiquid;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.TemplateRendering.Models
{
    public class RenderModel
    {
        /// <summary>
        /// Render template based on parameter
        /// </summary>
        /// <param name="namespaces">Template namespace location</param>
        /// <param name="templateLocation">Full Template location</param>
        /// <param name="values"></param>
        /// <returns></returns>
        public async Task<string> FromTemplate(string namespaces, string templateLocation, Dictionary<string, object> values)
        {
            try
            {
                // Read resource from embedded resource template
                string resource = string.Empty;

                // Make sure dictionary contain parameter for render. Else just use template
                if (values == null || values.Count <= 0)
                {
                    return resource;
                }

                resource = await ReadTemplate(namespaces, templateLocation);
                if (string.IsNullOrEmpty(resource))
                {
                    return resource;
                }
                // Render all the parameter into resource
                var template = Template.Parse(resource);
                return template.Render(Hash.FromDictionary(values));
            }
            catch (Exception ex)
            {
                return null;
            }
        }

        public async Task<string> ReadTemplate(string namespaces, string templateLocation)
        {
            try
            {
                Assembly assembly = Assembly.Load(namespaces);
                // Read resource from embedded resource template
                string resource = null;
                // TODO: Could find a better way to get assembly to retrieve the embedded resource template
                using (Stream stream = assembly.GetManifestResourceStream(templateLocation))
                {
                    using StreamReader reader = new StreamReader(stream, Encoding.UTF8);
                    resource = await reader.ReadToEndAsync();
                }
                return resource;
            }
            catch (Exception ex)
            {
                return null;
            }
        }

        public Stream GetImageStream(string namespaces, string templateLocation)
        {
            try
            {
                Assembly assembly = Assembly.Load(namespaces);
                // Read resource from embedded resource template
                Stream stream = assembly.GetManifestResourceStream(templateLocation);
                return stream;
            }
            catch (Exception ex)
            {
                return null;
            }
        }
    }
}
