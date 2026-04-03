using BuildLah.Commons.Enums;
using BuildLah.Project.Dtos;
using FluentValidation;
using System;

namespace BuildLah.Project.Validators
{
    public class UpdateClientInvoiceRequestValidator : AbstractValidator<UpdateClientInvoiceRequest>
    {
        public UpdateClientInvoiceRequestValidator()
        {
            RuleFor(x => x.AmountInvoiced)
                .GreaterThan(0)
                .WithErrorCode(ErrorCode.ERR_INVOICE_AMOUNT_REQUIRED.ToString())
                .WithMessage(ErrorCode.ERR_INVOICE_AMOUNT_REQUIRED.ToString());

            RuleFor(x => x.DueDate)
                .GreaterThanOrEqualTo(DateTime.UtcNow.Date)
                .When(x => x.DueDate.HasValue)
                .WithMessage("Due date cannot be in the past.");

            RuleFor(x => x.Remarks)
                .MaximumLength(2000)
                .When(x => !string.IsNullOrEmpty(x.Remarks))
                .WithErrorCode(ErrorCode.ERR_INVOICE_REMARKS_TOO_LONG.ToString())
                .WithMessage(ErrorCode.ERR_INVOICE_REMARKS_TOO_LONG.ToString());
        }
    }
}
