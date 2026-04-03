using BuildLah.Commons.Enums;
using FluentValidation;

namespace BuildLah.Project.Dtos.Validators
{
    public class UpdateClientPaymentRequestValidator : AbstractValidator<UpdateClientPaymentRequest>
    {
        public UpdateClientPaymentRequestValidator()
        {
            RuleFor(x => x.PaymentDate)
                .NotEmpty()
                .WithMessage("Payment date is required")
                .LessThanOrEqualTo(DateTime.UtcNow.Date)
                .WithMessage("Payment date cannot be in the future");

            RuleFor(x => x.PaymentMethod)
                .IsInEnum()
                .WithMessage(ErrorCode.ERR_ENUM_IS_NOT_VALID.ToString());

            RuleFor(x => x.ContactName)
                .MaximumLength(200)
                .When(x => !string.IsNullOrEmpty(x.ContactName))
                .WithMessage("Contact name cannot exceed 200 characters");

            RuleFor(x => x.TransactionNumber)
                .MaximumLength(100)
                .When(x => !string.IsNullOrEmpty(x.TransactionNumber))
                .WithMessage("Transaction number cannot exceed 100 characters");

            RuleFor(x => x.Remarks)
                .MaximumLength(2000)
                .When(x => !string.IsNullOrEmpty(x.Remarks))
                .WithMessage("Remarks cannot exceed 2000 characters");
        }
    }
}
