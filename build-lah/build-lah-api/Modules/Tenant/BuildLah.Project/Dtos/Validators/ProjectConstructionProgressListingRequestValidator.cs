using FluentValidation;
using BuildLah.Project.Models;
using BuildLah.Commons.Enums;

namespace BuildLah.Project.Validators
{
    public class ProjectConstructionProgressListingRequestValidator : AbstractValidator<ProjectConstructionProgressListingRequest>
    {
        public ProjectConstructionProgressListingRequestValidator()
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

            RuleFor(x => x.DateFrom)
                .LessThanOrEqualTo(x => x.DateTo)
                .WithMessage("DateFrom must be less than or equal to DateTo")
                .When(x => x.DateFrom.HasValue && x.DateTo.HasValue);
        }
    }
}

