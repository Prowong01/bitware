using Ganss.Xss;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Library.Helper
{
    public class HtmlSanitizerHelper
    {
        // TODO: Add your whitelist class name here
        private readonly string[] _whitelistClasses = new[] { "" };
        private HtmlSanitizer _sanitizer = null;

        public HtmlSanitizerHelper()
        {
            _sanitizer = new HtmlSanitizer();

            if(_whitelistClasses.Length > 0 && !string.IsNullOrEmpty(_whitelistClasses[0]))
            {
                _sanitizer.RemovingAttribute += (s, e) => e.Cancel = e.Attribute.Name == "class" && _whitelistClasses.Contains(e.Attribute.Value);
            }
        }

        /// <summary>
        /// Auto santize all string field
        /// </summary>
        /// <typeparam name="T"></typeparam>
        /// <param name="myCls"></param>
        public void SanitizeClass<T>(T myCls) where T : class
        {
            foreach (PropertyInfo prop in myCls.GetType().GetProperties())
            {
                var type = Nullable.GetUnderlyingType(prop.PropertyType) ?? prop.PropertyType;
                if (type == typeof(String))
                {
                    var val = prop.GetValue(myCls, null)?.ToString();
                    if (val == null)
                        continue;

                    var newVal = _sanitizer.Sanitize(val);
                    prop.SetValue(myCls, newVal);
                }
            }
            _sanitizer = null;
        }

        public string SanitizeField(string strField)
        {
            return _sanitizer.Sanitize(strField);
        }
    }
}
