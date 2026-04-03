using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Library.Helper
{
    public static class ExpressionHelper
    {
        public static Expression<Func<T, string>> CreateStringTypeSelectorExpression<T>(string propertyName)
        {
            var parameterExpression = Expression.Parameter(typeof(T));
            try
            {
                var prop = Expression.PropertyOrField(parameterExpression, propertyName);
                return (Expression<Func<T, string>>)Expression.Lambda(Expression.PropertyOrField(parameterExpression, propertyName), parameterExpression);
            }
            catch (Exception ex)
            {
                throw new Exception(ex.Message);
            }
        }

        public static Expression<Func<T, Object>> CreateDynamicSelectorExpression<T>(string propertyName)
        {
            ParameterExpression parameterExpression = Expression.Parameter(typeof(T));
            try
            {
                // Split the property path (e.g., "Vendor.Name" -> ["Vendor", "Name"])
                string[] propertyParts = propertyName.Split('.');

                Expression property = parameterExpression;

                // Build nested property access
                foreach (string part in propertyParts)
                {
                    property = Expression.PropertyOrField(property, part);
                }

                // Convert to object for return type
                Type funcType = typeof(Func<,>).MakeGenericType(typeof(T), typeof(object));
                LambdaExpression lambda = Expression.Lambda(funcType, Expression.Convert(property, typeof(object)), parameterExpression);

                return (Expression<Func<T, object>>)lambda;
            }
            catch (Exception ex)
            {
                throw new Exception(ex.Message);
            }
        }
    }
}
