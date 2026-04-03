using BuildLah.Commons.Enums;
using BuildLah.ThirdParty.Dtos.UpdateVendorFeedback;
using FluentValidation;

namespace BuildLah.ThirdParty.Dtos.Validators
{
    public class UpdateVendorFeedbackRequestValidator : AbstractValidator<UpdateVendorFeedbackRequest>
    {
        public UpdateVendorFeedbackRequestValidator()
        {
            RuleFor(x => x.Id)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.Comment)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_FEEDBACK_COMMENT_REQ.ToString())
                .MaximumLength(1000)
                .WithMessage(ErrorCode.ERR_FEEDBACK_COMMENT_MAXLENGTH.ToString());
        }
    }
}
