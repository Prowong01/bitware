using FluentValidation;
using BuildLah.Project.Models;
using BuildLah.Commons.Enums;

namespace BuildLah.Project.Validators
{
    public class ProjectPaymentTimelineListingRequestValidator : AbstractValidator<ProjectPaymentTimelineListingRequest>
    {
        public ProjectPaymentTimelineListingRequestValidator()
        {
            RuleFor(x => x.ProjectId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());
        }
    }
}

