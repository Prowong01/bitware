using BuildLah.Commons.Enums;
using FluentValidation;

namespace BuildLah.Project.Dtos.Validators
{
    public class UpdateVendorInvoiceRequestValidator : AbstractValidator<UpdateVendorInvoiceRequest>
    {
        public UpdateVendorInvoiceRequestValidator()
        {
            RuleFor(x => x.VendorInvoiceId)
                .NotEmpty()
                .WithErrorCode(ErrorCode.ERR_INVOICE_ID_REQUIRED.ToString())
                .WithMessage(ErrorCode.ERR_INVOICE_ID_REQUIRED.ToString());

            RuleFor(x => x.DateInvoiced)
                .NotEmpty()
                .WithErrorCode(ErrorCode.ERR_VENDOR_INVOICE_DATE_REQUIRED.ToString())
                .WithMessage(ErrorCode.ERR_VENDOR_INVOICE_DATE_REQUIRED.ToString());

            RuleFor(x => x.DueDate)
                .GreaterThanOrEqualTo(x => x.DateInvoiced)
                .When(x => x.DueDate.HasValue)
                .WithErrorCode(ErrorCode.ERR_VENDOR_INVOICE_DUE_DATE_INVALID.ToString())
                .WithMessage(ErrorCode.ERR_VENDOR_INVOICE_DUE_DATE_INVALID.ToString());

            RuleFor(x => x.Rows)
                .NotEmpty()
                .WithErrorCode(ErrorCode.ERR_VENDOR_INVOICE_ROWS_REQUIRED.ToString())
                .WithMessage(ErrorCode.ERR_VENDOR_INVOICE_ROWS_REQUIRED.ToString());

            RuleFor(x => x.Remarks)
                .MaximumLength(2000)
                .WithErrorCode(ErrorCode.ERR_VENDOR_INVOICE_NOTES_TOO_LONG.ToString())
                .WithMessage(ErrorCode.ERR_VENDOR_INVOICE_NOTES_TOO_LONG.ToString());
        }
    }
}
