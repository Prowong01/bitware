using BuildLah.Library.Helper;
using System;
using System.Linq;
using System.Linq.Expressions;
using System.Reflection;

namespace BuildLah.Library.Extensions
{
    public static class QueryableExtension
    {
        public static bool IsOrdered<T>(this IQueryable<T> queryable)
        {
            if (queryable == null)
            {
                throw new ArgumentNullException("queryable");
            }

            return queryable.Expression.Type == typeof(IOrderedQueryable<T>);
        }

        public static IQueryable<T> SmartOrderByAsc<T, TKey>(this IQueryable<T> queryable, Expression<Func<T, TKey>> keySelector)
        {
            if (queryable.IsOrdered())
            {
                var orderedQuery = queryable as IOrderedQueryable<T>;
                return orderedQuery.ThenBy(keySelector);
            }
            else
            {
                return queryable.OrderBy(keySelector);
            }
        }

        public static IQueryable<T> SmartOrderByDescending<T, TKey>(this IQueryable<T> queryable, Expression<Func<T, TKey>> keySelector)
        {
            if (queryable.IsOrdered())
            {
                var orderedQuery = queryable as IOrderedQueryable<T>;
                return orderedQuery.ThenByDescending(keySelector);
            }
            else
            {
                return queryable.OrderByDescending(keySelector);
            }
        }

        public static IQueryable<T> SmartOrderBy<T, TKey>(this IQueryable<T> queryable, Expression<Func<T, TKey>> keySelector, bool isDesc)
        {
            if (isDesc)
            {
                return queryable.SmartOrderByDescending(keySelector);
            }
            else
            {
                return queryable.SmartOrderByAsc(keySelector);
            }
        }

        public static IQueryable<T> SmartOrderBy<T>(this IQueryable<T> queryable, string propertyName, bool isDesc)
        {
            // Check property name
            if (string.IsNullOrEmpty(propertyName.Trim()))
            {
                throw new ArgumentNullException(nameof(propertyName));
            }

            propertyName = propertyName.Trim();

            // Check the property exists
            if (!PropertyPathExists<T>(propertyName))
            {
                throw new ArgumentException($"The property path {typeof(T)}.{propertyName} was not found.", nameof(propertyName));
            }

            var keySelector = ExpressionHelper.CreateDynamicSelectorExpression<T>(propertyName.Trim());
            if (isDesc)
            {
                return queryable.SmartOrderByDescending(keySelector);
            }
            else
            {
                return queryable.SmartOrderByAsc(keySelector);
            }
        }

        /// <summary>
        /// Get data from date range
        /// Eg: Frontend pass in date range, use UtcDateTime to pass in  
        /// </summary>
        /// <typeparam name="TSource"></typeparam>
        /// <param name="source"></param>
        /// <param name="keySelector"></param>
        /// <param name="startDate"></param>
        /// <param name="endDate"></param>
        /// <returns></returns>
        public static IQueryable<TSource> BetweenDate<TSource>(this IQueryable<TSource> source, Expression<Func<TSource, DateTime>> keySelector, DateTime startDate, DateTime endDate)
        {
            return BetweenDateExpression(source, keySelector, startDate, endDate.ToEndOfDate());
        }

        /// <summary>
        /// Get data from date range with timezone info
        /// Eg: Cronjob pass in utc date range and project timezone info 
        /// </summary>
        /// <typeparam name="TSource"></typeparam>
        /// <param name="source"></param>
        /// <param name="keySelector"></param>
        /// <param name="startDate"></param>
        /// <param name="endDate"></param>
        /// <param name="destinationTimeZoneInfo"></param>
        /// <returns></returns>
        public static IQueryable<TSource> BetweenDate<TSource>(this IQueryable<TSource> source, Expression<Func<TSource, DateTime>> keySelector, DateTime startDate, DateTime endDate, TimeZoneInfo destinationTimeZoneInfo)
        {
            return BetweenDateExpression(source, keySelector, startDate.ConvertTimeZoneStartDateToUtc(destinationTimeZoneInfo), endDate.ConvertTimeZoneEndDateToUtc(destinationTimeZoneInfo));
        }

        /// <summary>
        /// Get daily data
        /// Eg: Frontend pass a date, use UtcDateTime to pass in 
        /// </summary>
        /// <typeparam name="TSource"></typeparam>
        /// <param name="source"></param>
        /// <param name="keySelector"></param>
        /// <param name="date"></param>
        /// <returns></returns>
        public static IQueryable<TSource> BetweenSameDay<TSource>(this IQueryable<TSource> source, Expression<Func<TSource, DateTime>> keySelector, DateTime date)
        {
            var endDate = date.ToEndOfDate();
            return BetweenDateExpression(source, keySelector, date, endDate);
        }

        /// <summary>
        /// Get daily date with timezone
        /// Eg: Pass DateTime.UtcNow and project timezone
        /// </summary>
        /// <typeparam name="TSource"></typeparam>
        /// <param name="source"></param>
        /// <param name="keySelector"></param>
        /// <param name="date"></param>
        /// <param name="destinationTimeZoneInfo"></param>
        /// <returns></returns>
        public static IQueryable<TSource> BetweenSameDay<TSource>(this IQueryable<TSource> source, Expression<Func<TSource, DateTime>> keySelector, DateTime date, TimeZoneInfo destinationTimeZoneInfo)
        {
            var startDate = date.ConvertTimeZoneStartDateToUtc(destinationTimeZoneInfo);
            var endDate = startDate.ToEndOfDate();

            return BetweenDateExpression(source, keySelector, startDate, endDate);
        }

        private static IQueryable<TSource> BetweenDateExpression<TSource>(IQueryable<TSource> source, Expression<Func<TSource, DateTime>> keySelector, DateTime startDate, DateTime endDate)
        {
            var lessThanExp = Expression.GreaterThanOrEqual(keySelector.Body, Expression.Constant(startDate));
            var greaterThanExp = Expression.LessThan(keySelector.Body, Expression.Constant(endDate));
            Expression<Func<TSource, bool>> lambda1 = Expression.Lambda<Func<TSource, bool>>(lessThanExp, keySelector.Parameters);
            Expression<Func<TSource, bool>> lambda2 = Expression.Lambda<Func<TSource, bool>>(greaterThanExp, keySelector.Parameters);

            var finalExpression = AndExpression(lambda1, lambda2);
            //Output : query.Where(e.StartDate >= startdate && e.StartDate < endDate)
            return source.Where(finalExpression);
        }

        /// <summary>
        /// Only for valid for date range. (start of day until end of the day)
        /// Generate query today date in between start and end date column. 
        /// Start End Date column value must store in UTC format. E.g 2021-06-01 store as 2021-05-31T16:00:00:00Z
        /// </summary>
        /// <typeparam name="TSource"></typeparam>
        /// <param name="source"></param>
        /// <param name="Start Date Column"></param>
        /// <param name="End Date Column"></param>
        /// <returns></returns>
        public static IQueryable<TSource> TodayBetweenStartEndDate<TSource>(this IQueryable<TSource> source, Expression<Func<TSource, DateTime>> keySelectorStart, Expression<Func<TSource, DateTime>> keySelectorEnd, TimeZoneInfo timeZoneInfo)
        {
            DateTime today = DateTime.UtcNow.Date;
            if (timeZoneInfo != null)
            {
                today = DateTime.UtcNow.ConvertTimeZoneStartDateToUtc(timeZoneInfo);
            }

            // Cannot use same invoke expression
            //https://stackoverflow.com/questions/58630723/add-two-expressions-to-create-a-predicate-in-entity-framework-core-3-does-not-wo
            var lessThanExp = Expression.LessThanOrEqual(keySelectorStart.Body, Expression.Constant(today, typeof(DateTime)));
            var greaterThanExp = Expression.GreaterThanOrEqual(keySelectorEnd.Body, Expression.Constant(today, typeof(DateTime)));
            Expression<Func<TSource, bool>> lambda1 = Expression.Lambda<Func<TSource, bool>>(lessThanExp, keySelectorStart.Parameters);
            Expression<Func<TSource, bool>> lambda2 = Expression.Lambda<Func<TSource, bool>>(greaterThanExp, keySelectorEnd.Parameters);

            var finalExpression = AndExpression(lambda1, lambda2);
            //Output : query.Where(e.StartDate <= currentDate && e.EndDate >= currentDate)
            return source.Where(finalExpression);
        }

        public static IQueryable<T> Has<T>(this IQueryable<T> source, string propertyName, string searchKeyword)
        {
            if (string.IsNullOrEmpty(propertyName.Trim()))
            {
                throw new ArgumentNullException(nameof(propertyName));
            }
            // Check the search term
            if (string.IsNullOrEmpty(searchKeyword.Trim()))
            {
                throw new ArgumentNullException(nameof(searchKeyword));
            }

            var arg = Expression.Parameter(typeof(T), "p");
            var body = Expression.Call(
                Expression.Property(arg, propertyName),
                "Contains",
                null,
                Expression.Constant(searchKeyword.Trim()));

            var predicate = Expression.Lambda<Func<T, bool>>(body, arg);

            return source.Where(predicate);
        }

        private static Expression<Func<T, bool>> AndExpression<T>(Expression<Func<T, bool>> left, Expression<Func<T, bool>> right)
        {
            var visitor = new ParameterReplaceVisitor()
            {
                Target = right.Parameters[0],
                Replacement = left.Parameters[0],
            };

            var rewrittenRight = visitor.Visit(right.Body);
            var andExpression = Expression.AndAlso(left.Body, rewrittenRight);
            return Expression.Lambda<Func<T, bool>>(andExpression, left.Parameters);
        }
        private class ParameterReplaceVisitor : ExpressionVisitor
        {
            public ParameterExpression Target { get; set; }
            public ParameterExpression Replacement { get; set; }

            protected override Expression VisitParameter(ParameterExpression node)
            {
                return node == Target ? Replacement : base.VisitParameter(node);
            }
        }

        private static bool PropertyPathExists<T>(string propertyPath)
        {
            var properties = propertyPath.Split(".");
            var currentType = typeof(T);

            foreach (var prop in properties)
            {
                var propertyInfo = currentType.GetProperty(prop, BindingFlags.Public | BindingFlags.Instance);
                if (propertyInfo == null) return false;
                currentType = propertyInfo.PropertyType;
            }

            return true;
        }
    }
}
