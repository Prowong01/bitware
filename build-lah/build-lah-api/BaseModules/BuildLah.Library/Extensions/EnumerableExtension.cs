using System;
using System.Collections.Generic;
using System.Text;
using System.Linq;

namespace BuildLah.Library.Extensions
{
    /// <summary>
    /// Extension methods for Enumerable class.
    /// </summary>
    public static class EnumerableExtension
    {
        /// <summary>
        /// Indicates whether this enumerable is null or empty.
        /// </summary>
        public static bool IsBlank<T>(this IEnumerable<T> source)
        {
            return (source == null || !source.Any());
        }
        public static List<List<T>> Split<T>(this IEnumerable<T> collection, int size)
        {
            var chunks = new List<List<T>>();
            var count = 0;
            var temp = new List<T>();

            foreach (var element in collection)
            {
                if (count++ == size)
                {
                    chunks.Add(temp);
                    temp = new List<T>();
                    count = 1;
                }
                temp.Add(element);
            }
            chunks.Add(temp);

            return chunks;
        }
        public static T MaxElement<T, R>(this IEnumerable<T> container, Func<T, R> valuingFoo) where R : IComparable
        {
            var enumerator = container.GetEnumerator();
            if (!enumerator.MoveNext())
                throw new ArgumentException("Container is empty!");

            var maxElem = enumerator.Current;
            var maxVal = valuingFoo(maxElem);

            while (enumerator.MoveNext())
            {
                var currVal = valuingFoo(enumerator.Current);

                if (currVal.CompareTo(maxVal) > 0)
                {
                    maxVal = currVal;
                    maxElem = enumerator.Current;
                }
            }

            return maxElem;
        }

        public static decimal? Median<T>(this IEnumerable<T> source, Func<T, decimal?> func)
        {
            if (source == null)
                throw new ArgumentNullException("Source is empty");
            if (source.Select(func).All(x => x == null))
                return null;

            var data = source.Select(func).Where(n => n.HasValue).Select(n => n.Value).OrderBy(n => n).ToArray();

            if (data.Length % 2 == 0)
                return (data[data.Length / 2 - 1] + data[data.Length / 2]) / 2;
            else
                return (data[data.Length / 2]);
        }
    }
}
