using BuildLah.Commons.Enums;
using FluentValidation;

namespace BuildLah.Project.Dtos.Validators
{
    public class UpdateVendorPaymentRequestValidator : AbstractValidator<UpdateVendorPaymentRequest>
    {
        public UpdateVendorPaymentRequestValidator()
        {
            RuleFor(x => x.PaymentDate)
                .NotEmpty()
                .WithErrorCode(ErrorCode.ERR_PAYMENT_DATE_REQUIRED.ToString())
                .WithMessage(ErrorCode.ERR_PAYMENT_DATE_REQUIRED.ToString());

            RuleFor(x => x.PaymentMethod)
                .IsInEnum()
                .WithErrorCode(ErrorCode.ERR_PAYMENT_METHOD_REQUIRED.ToString())
                .WithMessage(ErrorCode.ERR_PAYMENT_METHOD_REQUIRED.ToString());

            RuleFor(x => x.TransactionNumber)
                .MaximumLength(200)
                .WithErrorCode(ErrorCode.ERR_PAYMENT_REFERENCE_TOO_LONG.ToString())
                .WithMessage(ErrorCode.ERR_PAYMENT_REFERENCE_TOO_LONG.ToString());

            RuleFor(x => x.Remarks)
                .MaximumLength(2000)
                .WithErrorCode(ErrorCode.ERR_PAYMENT_NOTES_TOO_LONG.ToString())
                .WithMessage(ErrorCode.ERR_PAYMENT_NOTES_TOO_LONG.ToString());
        }
    }
}
