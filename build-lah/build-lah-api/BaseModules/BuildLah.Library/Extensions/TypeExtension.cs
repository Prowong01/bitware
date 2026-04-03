using System;
using System.Reflection;

namespace BuildLah.Library.Extensions
{
    public static class TypeExtension
    {
        /// <summary>
        /// check is property in the particular domain
        /// </summary>
        /// <param name="type"></param>
        /// <param name="name">property name</param>
        /// <param name="isCaseSensitive">Default property name is not case sensitive</param>
        /// <returns></returns>
        public static bool HasPublicProperty(this Type type, string name, bool isCaseSensitive = false)
        {
            if (isCaseSensitive)
            {
                return type.GetProperty(name) != null;
            }
            else
            {
                // ignore case sensitive
                return type.GetProperty(name, BindingFlags.IgnoreCase | BindingFlags.Public | BindingFlags.Instance) != null;
            }
        }

        public static PropertyInfo GetPublicProperty(this Type type, string name, bool isCaseSensitive = false)
        {
            if (isCaseSensitive)
            {
                return type.GetProperty(name);
            }
            else
            {
                // ignore case sensitive
                return type.GetProperty(name, BindingFlags.IgnoreCase | BindingFlags.Public | BindingFlags.Instance);
            }
        }
    }
}
