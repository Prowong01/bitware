using BuildLah.Library.Extensions;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.EfCore.Helper.Extensions
{
    public static class QueryableExtension
    {
        public static IQueryable<T> WhereLike<T>(this IQueryable<T> source, string propertyName, string searchKeyword)
        {
            // Check property name
            if (string.IsNullOrEmpty(propertyName.Trim()))
            {
                throw new ArgumentNullException(nameof(propertyName));
            }

            // Check the search term
            if (string.IsNullOrEmpty(searchKeyword.Trim()))
            {
                throw new ArgumentNullException(nameof(searchKeyword));
            }

            // Check the property exists
            var property = typeof(T).GetPublicProperty(propertyName.Trim());
            if (property == null)
            {
                throw new ArgumentException($"The property {typeof(T)}.{propertyName} was not found.", nameof(propertyName));
            }

            // Check the property type
            if (property.PropertyType != typeof(string))
            {
                throw new ArgumentException($"The specified property must be of type {typeof(string)}.", nameof(propertyName));
            }

            // Get expression constants
            var searchPattern = "%" + searchKeyword.Trim() + "%";
            var itemParameter = Expression.Parameter(typeof(T), "item");
            // Get from uow project
            var functions = Expression.Property(null, typeof(EF).GetProperty(nameof(EF.Functions)));
            var likeFunction = typeof(DbFunctionsExtensions).GetMethod(nameof(DbFunctionsExtensions.Like), new Type[] { functions.Type, typeof(string), typeof(string) });

            // Build the property expression and return it
            Expression selectorExpression = Expression.Property(itemParameter, property.Name);

            // likeFunction case sensitive or not depend on db collation
            selectorExpression = Expression.Call(null, likeFunction, functions, selectorExpression, Expression.Constant(searchPattern));
            return source.Where(Expression.Lambda<Func<T, bool>>(selectorExpression, itemParameter));
        }

        public static IQueryable<T> WhereLike<T>(this IQueryable<T> source, IEnumerable<string> propertyNames, string searchKeyword)
        {
            // Check property name
            if (!(propertyNames?.Any() ?? false))
            {
                throw new ArgumentNullException(nameof(propertyNames));
            }

            // Check the search term
            if (string.IsNullOrEmpty(searchKeyword.Trim()))
            {
                throw new ArgumentNullException(nameof(searchKeyword));
            }

            // Check the property exists
            var properties = propertyNames.Select(p => typeof(T).GetPublicProperty(p.Trim())).AsEnumerable();
            if (properties.Any(p => p == null))
            {
                throw new ArgumentException($"One or more specified properties was not found on type {typeof(T)}: {string.Join(",", properties.Where(p => p == null).Select((p, i) => propertyNames.ElementAt(i)))}.", nameof(propertyNames));
            }

            // Check the property type
            if (properties.Any(p => p.PropertyType != typeof(string)))
            {
                throw new ArgumentException($"The specified properties must be of type {typeof(string)}: {string.Join(",", properties.Where(p => p.PropertyType != typeof(string)).Select(p => p.Name))}.", nameof(propertyNames));
            }

            // Get the expression constants
            var searchPattern = "%" + searchKeyword.Trim() + "%";
            var itemParameter = Expression.Parameter(typeof(T), "item");
            var functions = Expression.Property(null, typeof(EF).GetProperty(nameof(EF.Functions)));
            var likeFunction = typeof(DbFunctionsExtensions).GetMethod(nameof(DbFunctionsExtensions.Like), new Type[] { functions.Type, typeof(string), typeof(string) });

            // Build the expression and return it
            Expression selectorExpression = null;
            foreach (var property in properties)
            {
                var previousSelectorExpression = selectorExpression;
                selectorExpression = Expression.Property(itemParameter, property.Name);
                selectorExpression = Expression.Call(null, likeFunction, functions, selectorExpression, Expression.Constant(searchPattern));
                if (previousSelectorExpression != null)
                {
                    selectorExpression = Expression.Or(previousSelectorExpression, selectorExpression);
                }
            }
            return source.Where(Expression.Lambda<Func<T, bool>>(selectorExpression, itemParameter));
        }
    }
}
