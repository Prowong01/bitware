using FluentValidation;
using BuildLah.Commons.Enums;

namespace BuildLah.Project.Dtos.Validators
{
    public class CreateVarianceOrderRequestValidator : AbstractValidator<CreateVarianceOrderRequest>
    {
        public CreateVarianceOrderRequestValidator()
        {
            RuleFor(x => x.ProjectId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_VARIANCE_PROJECT_ID_REQ.ToString());

            RuleFor(x => x.Description)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_VARIANCE_DESCRIPTION_REQ.ToString())
                .MaximumLength(500)
                .WithMessage(ErrorCode.ERR_VARIANCE_DESCRIPTION_MAXLENGTH.ToString());

            RuleFor(x => x.Remarks)
                .MaximumLength(1000)
                .WithMessage(ErrorCode.ERR_VARIANCE_REMARKS_MAXLENGTH.ToString())
                .When(x => !string.IsNullOrEmpty(x.Remarks));

            RuleFor(x => x.DiscountPercentage)
                .InclusiveBetween(0, 100)
                .WithMessage(ErrorCode.ERR_VARIANCE_DISCOUNT_PERCENTAGE_INVALID.ToString())
                .When(x => x.DiscountPercentage.HasValue);

            RuleFor(x => x.DiscountAmount)
                .GreaterThanOrEqualTo(0)
                .WithMessage(ErrorCode.ERR_VARIANCE_DISCOUNT_AMOUNT_INVALID.ToString())
                .When(x => x.DiscountAmount.HasValue);

            RuleFor(x => x.Rows)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_VARIANCE_ROWS_REQ.ToString());

            RuleForEach(x => x.Rows).SetValidator(new VarianceOrderRowRequestValidator());
        }
    }
}
