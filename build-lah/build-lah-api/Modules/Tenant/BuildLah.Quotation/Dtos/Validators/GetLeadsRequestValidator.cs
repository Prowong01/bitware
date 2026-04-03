using FluentValidation;
using BuildLah.Lead.Models;
using BuildLah.Commons.Enums;

namespace BuildLah.Lead.Dtos.Validators
{
    public class GetLeadsRequestValidator : AbstractValidator<GetLeadsRequest>
    {
        public GetLeadsRequestValidator()
        {
            RuleFor(x => x.Keywords)
                .MaximumLength(100)
                .WithMessage(ErrorCode.ERR_SEARCHTERM_MAXLENGTH.ToString())
                .When(x => !string.IsNullOrEmpty(x.Keywords));

            RuleFor(x => x.Skip)
                .GreaterThanOrEqualTo(0)
                .WithMessage(ErrorCode.ERR_SKIP_INVALID.ToString());

            RuleFor(x => x.Take)
                .GreaterThan(0)
                .WithMessage(ErrorCode.ERR_PAGESIZE_INVALID.ToString())
                .LessThanOrEqualTo(100)
                .WithMessage(ErrorCode.ERR_PAGESIZE_INVALID.ToString());
        }
    }
}