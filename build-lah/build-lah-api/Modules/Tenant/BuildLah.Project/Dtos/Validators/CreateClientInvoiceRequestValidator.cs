using BuildLah.Commons.Enums;
using FluentValidation;
using System;

namespace BuildLah.Project.Dtos.Validators
{
    public class CreateClientInvoiceRequestValidator : AbstractValidator<CreateClientInvoiceRequest>
    {
        public CreateClientInvoiceRequestValidator()
        {
            RuleFor(x => x.StageNumber)
                .GreaterThan(0)
                .WithErrorCode(ErrorCode.ERR_STAGE_NOT_FOUND.ToString())
                .WithMessage(ErrorCode.ERR_STAGE_NOT_FOUND.ToString());

            RuleFor(x => x.AmountInvoiced)
                .GreaterThan(0)
                .WithErrorCode(ErrorCode.ERR_INVOICE_AMOUNT_REQUIRED.ToString())
                .WithMessage(ErrorCode.ERR_INVOICE_AMOUNT_REQUIRED.ToString());

            RuleFor(x => x.DueDate)
                .NotEmpty()
                .WithErrorCode(ErrorCode.ERR_INVOICE_DUE_DATE_REQUIRED.ToString())
                .WithMessage(ErrorCode.ERR_INVOICE_DUE_DATE_REQUIRED.ToString());

            RuleFor(x => x.Remarks)
                .MaximumLength(2000)
                .When(x => !string.IsNullOrEmpty(x.Remarks))
                .WithErrorCode(ErrorCode.ERR_INVOICE_REMARKS_TOO_LONG.ToString())
                .WithMessage(ErrorCode.ERR_INVOICE_REMARKS_TOO_LONG.ToString());
        }
    }
}
