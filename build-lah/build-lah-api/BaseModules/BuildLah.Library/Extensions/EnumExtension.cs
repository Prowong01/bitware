using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Reflection;

namespace BuildLah.Library.Extensions
{
    public static class EnumExtension
    {
        public static bool IsDefined<T>(T value)
            where T : Enum
        {
            return Enum.IsDefined(typeof(T), value);
        }

        public static List<T> ToList<T>()
            where T : Enum
        {
            return Enum.GetValues(typeof(T)).Cast<T>().ToList();
        }

        public static string GetDisplayName(this Enum value)
        {
            var attribute = GetAttribute<DisplayAttribute>(value);
            return attribute?.Name ?? value.ToString();
        }

        public static string GetDescription(this Enum value)
        {
            var attribute = GetAttribute<DescriptionAttribute>(value);
            return attribute?.Description ?? value.ToString();
        }

        public static string GetShortName(this Enum value)
        {
            var attribute = GetAttribute<DisplayAttribute>(value);
            return attribute?.ShortName ?? value.ToString();
        }

        private static FieldInfo GetFieldInfo(Enum value)
        {
            return value.GetType().GetField(value.ToString());
        }

        private static T GetAttribute<T>(Enum value)
            where T : Attribute
        {
            var fieldInfo = GetFieldInfo(value);

            return GetAttribute<T>(fieldInfo);
        }

        private static T GetAttribute<T>(MemberInfo memberInfo)
            where T : Attribute
        {
            object attribute = memberInfo?.GetCustomAttributes(typeof(T), false)?.FirstOrDefault();

            return attribute == null ? null : (T)attribute;
        }
    }
}
