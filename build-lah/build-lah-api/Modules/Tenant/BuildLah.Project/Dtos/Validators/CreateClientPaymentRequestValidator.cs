using BuildLah.Attachment.Models;
using BuildLah.Commons.Enums;
using FluentValidation;
using System;
using System.IO;
using System.Linq;

namespace BuildLah.Project.Dtos.Validators
{
    public class CreateClientPaymentRequestValidator : AbstractValidator<CreateClientPaymentRequest>
    {
        private readonly AttachmentSettings _attachmentSettings;
        private static readonly string[] AllowedReceiptExtensions = { ".pdf", ".jpg", ".jpeg", ".png" };

        public CreateClientPaymentRequestValidator(AttachmentSettings attachmentSettings)
        {
            _attachmentSettings = attachmentSettings;

            RuleFor(x => x.PaymentDate)
                .NotEmpty()
                .WithErrorCode(ErrorCode.ERR_PAYMENT_DATE_REQUIRED.ToString())
                .WithMessage(ErrorCode.ERR_PAYMENT_DATE_REQUIRED.ToString())
                .LessThanOrEqualTo(DateTime.UtcNow.Date)
                .WithErrorCode(ErrorCode.ERR_PAYMENT_DATE_FUTURE.ToString())
                .WithMessage(ErrorCode.ERR_PAYMENT_DATE_FUTURE.ToString());

            RuleFor(x => x.AmountReceived)
                .GreaterThan(0)
                .WithErrorCode(ErrorCode.ERR_PAYMENT_AMOUNT_REQUIRED.ToString())
                .WithMessage(ErrorCode.ERR_PAYMENT_AMOUNT_REQUIRED.ToString());

            RuleFor(x => x.PaymentMethod)
                .IsInEnum()
                .WithErrorCode(ErrorCode.ERR_PAYMENT_METHOD_REQUIRED.ToString())
                .WithMessage(ErrorCode.ERR_PAYMENT_METHOD_REQUIRED.ToString());

            RuleFor(x => x.ContactName)
                .MaximumLength(200)
                .When(x => !string.IsNullOrEmpty(x.ContactName));

            RuleFor(x => x.TransactionNumber)
                .MaximumLength(100)
                .When(x => !string.IsNullOrEmpty(x.TransactionNumber))
                .WithErrorCode(ErrorCode.ERR_PAYMENT_REFERENCE_TOO_LONG.ToString())
                .WithMessage(ErrorCode.ERR_PAYMENT_REFERENCE_TOO_LONG.ToString());

            RuleFor(x => x.Remarks)
                .MaximumLength(2000)
                .When(x => !string.IsNullOrEmpty(x.Remarks))
                .WithErrorCode(ErrorCode.ERR_PAYMENT_NOTES_TOO_LONG.ToString())
                .WithMessage(ErrorCode.ERR_PAYMENT_NOTES_TOO_LONG.ToString());

            RuleFor(x => x.PaymentAttachment)
                .NotNull()
                .WithErrorCode(ErrorCode.ERR_PAYMENT_ATTACHMENT_REQUIRED.ToString())
                .WithMessage(ErrorCode.ERR_PAYMENT_ATTACHMENT_REQUIRED.ToString());

            RuleFor(x => x.PaymentAttachment)
                .Must(file => file.Length <= _attachmentSettings.MaxFileSizeInBytes)
                .WithErrorCode(ErrorCode.ERR_FILE_SIZE_EXCEEDED.ToString())
                .WithMessage(ErrorCode.ERR_FILE_SIZE_EXCEEDED.ToString())
                .Must(HasValidReceiptExtension)
                .WithErrorCode(ErrorCode.ERR_FILE_EXTENSION_INVALID.ToString())
                .WithMessage(ErrorCode.ERR_FILE_EXTENSION_INVALID.ToString())
                .When(x => x.PaymentAttachment != null);
        }

        private bool HasValidReceiptExtension(Microsoft.AspNetCore.Http.IFormFile file)
        {
            if (file == null) return true;
            var extension = Path.GetExtension(file.FileName)?.ToLowerInvariant();
            return AllowedReceiptExtensions.Contains(extension);
        }
    }
}
