using BuildLah.Commons.Enums;
using FluentValidation;

namespace BuildLah.Project.Dtos.Validators
{
    public class VarianceOrderRowRequestValidator : AbstractValidator<VarianceOrderRowRequest>
    {
        public VarianceOrderRowRequestValidator()
        {
            RuleFor(x => x.Description)
                .NotEmpty().When(x => !x.IsSubHeading)
                .MaximumLength(500);

            RuleFor(x => x.Amount)
                .Null().When(x => x.IsSubHeading)
                .WithErrorCode(ErrorCode.ERR_VARIANCE_SUBHEADING_MUST_BE_NULL.ToString());

            RuleFor(x => x.Quantity)
                .GreaterThan(0).When(x => !x.IsSubHeading);

            RuleFor(x => x.UnitPrice)
                .GreaterThanOrEqualTo(0).When(x => !x.IsSubHeading);

            RuleFor(x => x.DiscountPercentage)
                .InclusiveBetween(0, 100).When(x => x.DiscountPercentage.HasValue);

            RuleFor(x => x.TaxPercentage)
                .InclusiveBetween(0, 100).When(x => x.TaxPercentage.HasValue);
        }
    }
}
