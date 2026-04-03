using BuildLah.Commons.Enums;
using FluentValidation;

namespace BuildLah.Tenant.Dtos.Validators
{
    public class UpdateDocumentPrefixSettingsRequestValidator : AbstractValidator<UpdateDocumentPrefixSettingsRequest>
    {
        private const string PrefixPattern = "^[A-Z0-9-]+$";
        private const int MaxPrefixLength = 10;

        public UpdateDocumentPrefixSettingsRequestValidator()
        {
            // Project prefix validation
            When(x => !string.IsNullOrWhiteSpace(x.ProjectPrefix), () =>
            {
                RuleFor(x => x.ProjectPrefix)
                    .MaximumLength(MaxPrefixLength)
                    .WithErrorCode(ErrorCode.ERR_PREFIX_MAXLENGTH.ToString())
                    .Matches(PrefixPattern)
                    .WithErrorCode(ErrorCode.ERR_PREFIX_INVALID_FORMAT.ToString());
            });

            // Quotation prefix validation
            When(x => !string.IsNullOrWhiteSpace(x.QuotationPrefix), () =>
            {
                RuleFor(x => x.QuotationPrefix)
                    .MaximumLength(MaxPrefixLength)
                    .WithErrorCode(ErrorCode.ERR_PREFIX_MAXLENGTH.ToString())
                    .Matches(PrefixPattern)
                    .WithErrorCode(ErrorCode.ERR_PREFIX_INVALID_FORMAT.ToString());
            });

            // Variance Order prefix validation
            When(x => !string.IsNullOrWhiteSpace(x.VarianceOrderPrefix), () =>
            {
                RuleFor(x => x.VarianceOrderPrefix)
                    .MaximumLength(MaxPrefixLength)
                    .WithErrorCode(ErrorCode.ERR_PREFIX_MAXLENGTH.ToString())
                    .Matches(PrefixPattern)
                    .WithErrorCode(ErrorCode.ERR_PREFIX_INVALID_FORMAT.ToString());
            });

            // Client Invoice prefix validation
            When(x => !string.IsNullOrWhiteSpace(x.ClientInvoicePrefix), () =>
            {
                RuleFor(x => x.ClientInvoicePrefix)
                    .MaximumLength(MaxPrefixLength)
                    .WithErrorCode(ErrorCode.ERR_PREFIX_MAXLENGTH.ToString())
                    .Matches(PrefixPattern)
                    .WithErrorCode(ErrorCode.ERR_PREFIX_INVALID_FORMAT.ToString());
            });

            // Client Payment prefix validation
            When(x => !string.IsNullOrWhiteSpace(x.ClientPaymentPrefix), () =>
            {
                RuleFor(x => x.ClientPaymentPrefix)
                    .MaximumLength(MaxPrefixLength)
                    .WithErrorCode(ErrorCode.ERR_PREFIX_MAXLENGTH.ToString())
                    .Matches(PrefixPattern)
                    .WithErrorCode(ErrorCode.ERR_PREFIX_INVALID_FORMAT.ToString());
            });

            // Vendor Invoice prefix validation
            When(x => !string.IsNullOrWhiteSpace(x.VendorInvoicePrefix), () =>
            {
                RuleFor(x => x.VendorInvoicePrefix)
                    .MaximumLength(MaxPrefixLength)
                    .WithErrorCode(ErrorCode.ERR_PREFIX_MAXLENGTH.ToString())
                    .Matches(PrefixPattern)
                    .WithErrorCode(ErrorCode.ERR_PREFIX_INVALID_FORMAT.ToString());
            });

            // Vendor Payment prefix validation
            When(x => !string.IsNullOrWhiteSpace(x.VendorPaymentPrefix), () =>
            {
                RuleFor(x => x.VendorPaymentPrefix)
                    .MaximumLength(MaxPrefixLength)
                    .WithErrorCode(ErrorCode.ERR_PREFIX_MAXLENGTH.ToString())
                    .Matches(PrefixPattern)
                    .WithErrorCode(ErrorCode.ERR_PREFIX_INVALID_FORMAT.ToString());
            });
        }
    }
}
