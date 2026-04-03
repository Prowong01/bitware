using BuildLah.Library.Helper;
using FluentValidation;
using FluentValidation.Internal;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Commons.Extensions
{
    public static class FluentValidationExtension
    {
        public static IRuleBuilderOptions<T, string> IsSupportedCountryCode<T>(this IRuleBuilder<T, string> ruleBuilder, string errorMessage = null)
        {
            return ruleBuilder
                .Must(countryCode => !string.IsNullOrWhiteSpace(countryCode) && PhoneNumberHelper.IsSupportedCountryCode(countryCode))
                .WithMessage(errorMessage ?? "Unsupported country code.");
        }

        public static IRuleBuilderOptions<T, string> IsValidNumber<T>(this IRuleBuilder<T, string> ruleBuilder, Expression<Func<T, string>> expression, string errorMessage = null)
        {
            return ruleBuilder
                .Must((x, phoneNumber) => PhoneNumberHelper.IsValidPhoneNumber(phoneNumber, ((PropertyInfo)expression.GetMember()).GetValue(x)?.ToString()))
                .WithMessage(x => errorMessage ?? "Invalid phone number.");
        }
    }
}
