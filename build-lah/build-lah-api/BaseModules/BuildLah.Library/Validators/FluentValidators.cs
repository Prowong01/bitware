using BuildLah.Library.Extensions;
using FluentValidation;

namespace BuildLah.Library.Validators
{
    public static class FluentValidators
    {
        public static IRuleBuilderOptions<T, string> EmailAddressNotAllowPlusSign<T>(this IRuleBuilder<T, string> ruleBuilder)
        {
            return ruleBuilder
                //.Matches(StringExtension.EmailNotAllowPlus) // both pattern can be use
                .Must(i => i.IsEmailNoPlusSign())
                .WithMessage("{ PropertyName } must be a valid email address.");
        }

        public static IRuleBuilderOptions<T, string> IsAlphaNumeric<T>(this IRuleBuilder<T, string> ruleBuilder)
        {
            return ruleBuilder
                //.Matches(StringExtension.EmailNotAllowPlus) // both pattern can be use
                .Must(i => i.IsAlphaNumeric())
                .WithMessage("{ PropertyName } must be a alphanumeric format.");
        }
    }
}
