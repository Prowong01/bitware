using FluentValidation;
using BuildLah.Lead.Models;
using BuildLah.Commons.Enums;

namespace BuildLah.Lead.Dtos.Validators
{
    public class GetLeadActivitiesRequestValidator : AbstractValidator<GetLeadActivitiesRequest>
    {
        public GetLeadActivitiesRequestValidator()
        {
            RuleFor(x => x.LeadId)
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

            RuleFor(x => x.FromDate)
                .LessThanOrEqualTo(x => x.ToDate)
                .WithMessage("From date must be less than or equal to To date")
                .When(x => x.FromDate.HasValue && x.ToDate.HasValue);
        }
    }
}