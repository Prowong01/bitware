using FluentValidation;
using BuildLah.Project.Models;
using BuildLah.Commons.Enums;

namespace BuildLah.Project.Validators
{
    public class TimelineListingRequestValidator : AbstractValidator<TimelineListingRequest>
    {
        public TimelineListingRequestValidator()
        {
            RuleFor(x => x.ProjectId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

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

