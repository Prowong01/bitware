using BuildLah.Commons.Enums;
using BuildLah.ThirdParty.Dtos.CreateVendorFeedback;
using FluentValidation;

namespace BuildLah.ThirdParty.Dtos.Validators
{
    public class CreateVendorFeedbackRequestValidator : AbstractValidator<CreateVendorFeedbackRequest>
    {
        public CreateVendorFeedbackRequestValidator()
        {
            RuleFor(x => x.VendorSupplierId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_VENDOR_SUPPLIER_ID_REQ.ToString());

            RuleFor(x => x.Comment)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_FEEDBACK_COMMENT_REQ.ToString())
                .MaximumLength(1000)
                .WithMessage(ErrorCode.ERR_FEEDBACK_COMMENT_MAXLENGTH.ToString());
        }
    }
}
