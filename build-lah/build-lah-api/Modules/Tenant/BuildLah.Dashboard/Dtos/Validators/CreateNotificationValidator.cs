using BuildLah.Commons.Enums;
using BuildLah.Dashboard.Models;
using FluentValidation;

namespace BuildLah.Dashboard.Dtos.Validators
{
    public class CreateNotificationValidator : AbstractValidator<CreateNotificationRequest>
    {
        public CreateNotificationValidator()
        {
            RuleFor(x => x.UserId)
                .NotEmpty().WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.Title)
                .NotEmpty()
                .MaximumLength(255);

            RuleFor(x => x.Message)
                .NotEmpty()
                .MaximumLength(1000);

            RuleFor(x => x.NotificationType)
                .NotEmpty()
                .MaximumLength(50);
        }
    }
}
