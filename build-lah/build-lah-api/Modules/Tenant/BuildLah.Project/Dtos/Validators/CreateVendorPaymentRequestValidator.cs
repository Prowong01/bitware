using BuildLah.Commons.Enums;
using FluentValidation;
using System;

namespace BuildLah.Project.Dtos.Validators
{
    public class CreateVendorPaymentRequestValidator : AbstractValidator<CreateVendorPaymentRequest>
    {
        public CreateVendorPaymentRequestValidator()
        {
            RuleFor(x => x.PaymentDate)
                .NotEmpty()
                .WithErrorCode(ErrorCode.ERR_PAYMENT_DATE_REQUIRED.ToString())
                .WithMessage(ErrorCode.ERR_PAYMENT_DATE_REQUIRED.ToString());

            RuleFor(x => x.AmountPaid)
                .GreaterThan(0)
                .WithErrorCode(ErrorCode.ERR_PAYMENT_AMOUNT_REQUIRED.ToString())
                .WithMessage(ErrorCode.ERR_PAYMENT_AMOUNT_REQUIRED.ToString());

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
