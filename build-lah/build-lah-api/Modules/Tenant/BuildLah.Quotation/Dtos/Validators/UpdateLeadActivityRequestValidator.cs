using FluentValidation;
using BuildLah.Lead.Models;
using BuildLah.Commons.Enums;

namespace BuildLah.Lead.Dtos.Validators
{
    public class UpdateLeadActivityRequestValidator : AbstractValidator<UpdateLeadActivityRequest>
    {
        public UpdateLeadActivityRequestValidator()
        {
            RuleFor(x => x.Id)
                .NotEqual(Guid.Empty)
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.ActivityName)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString())
                .MaximumLength(256)
                .WithMessage(ErrorCode.ERR_NAME_MAXLENGTH.ToString());

            RuleFor(x => x.FollowUpDate)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString())
                .GreaterThanOrEqualTo(DateTime.Today.AddDays(-30))
                .WithMessage(ErrorCode.ERR_INVALID_END_DATE.ToString());

            RuleFor(x => x.Status)
                .IsInEnum()
                .WithMessage(ErrorCode.ERR_ENUM_IS_NOT_VALID.ToString());

            RuleFor(x => x.AttendeeIds)
                .Must(attendeeIds => attendeeIds == null || attendeeIds.All(id => id != Guid.Empty))
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString())
                .When(x => x.AttendeeIds != null && x.AttendeeIds.Any());

            RuleFor(x => x.ActivityLocation)
                .MaximumLength(256)
                .WithMessage(ErrorCode.ERR_NAME_MAXLENGTH.ToString())
                .When(x => !string.IsNullOrEmpty(x.ActivityLocation));

            RuleFor(x => x.Notes)
                .MaximumLength(2000)
                .WithMessage(ErrorCode.ERR_REMARKS_MAXLENGTH.ToString())
                .When(x => !string.IsNullOrEmpty(x.Notes));
        }
    }
}