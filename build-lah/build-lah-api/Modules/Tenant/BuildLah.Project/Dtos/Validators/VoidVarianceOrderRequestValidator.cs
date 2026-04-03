using BuildLah.Commons.Enums;
using FluentValidation;

namespace BuildLah.Project.Dtos.Validators
{
    public class VoidVarianceOrderRequestValidator : AbstractValidator<VoidVarianceOrderRequest>
    {
        public VoidVarianceOrderRequestValidator()
        {
            RuleFor(x => x.Reason)
                .NotEmpty()
                .WithErrorCode(ErrorCode.ERR_VARIANCE_VOID_REASON_REQUIRED.ToString())
                .MaximumLength(2000);
        }
    }
}
