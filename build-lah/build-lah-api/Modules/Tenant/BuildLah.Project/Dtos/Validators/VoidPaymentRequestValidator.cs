using BuildLah.Commons.Enums;
using BuildLah.Project.Dtos;
using FluentValidation;

namespace BuildLah.Project.Validators
{
    public class VoidPaymentRequestValidator : AbstractValidator<VoidPaymentRequest>
    {
        public VoidPaymentRequestValidator()
        {
            RuleFor(x => x.Reason)
                .NotEmpty()
                .WithMessage("Void reason is required.")
                .MaximumLength(500)
                .WithMessage("Void reason cannot exceed 500 characters.");
        }
    }
}
