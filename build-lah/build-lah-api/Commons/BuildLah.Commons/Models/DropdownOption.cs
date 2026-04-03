using BuildLah.Library.Extensions;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Commons.Models
{
    public class DropdownOption
    {
        public static List<DropdownOption<TEnum>> ToList<TEnum>()
            where TEnum : Enum
        {
            return EnumExtension.ToList<TEnum>()
                .Select(x => new DropdownOption<TEnum>
                {
                    Label = x.GetDisplayName(),
                    Value = x,
                })
                .ToList();
        }
    }

    public class DropdownOption<T> : DropdownOption
    {
        public string Label { get; set; }
        public T Value { get; set; }
    }
}
