using FluentValidation;
using BuildLah.Attachment.Models;
using BuildLah.Commons.Enums;

namespace BuildLah.Attachment.Dtos.Validators
{
    public class CreateBulkAttachmentsRequestValidator : AbstractValidator<CreateBulkAttachmentsRequest>
    {
        private readonly AttachmentSettings _settings;

        public CreateBulkAttachmentsRequestValidator(AttachmentSettings settings)
        {
            _settings = settings;

            RuleFor(x => x.ReferenceId)
                .NotEqual(Guid.Empty)
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.Module)
                .IsInEnum()
                .WithMessage(ErrorCode.ERR_ENUM_IS_NOT_VALID.ToString());

            RuleFor(x => x.Files)
                .NotNull()
                .WithMessage(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString())
                .Must(files => files != null && files.Any())
                .WithMessage("At least one file must be provided");

            RuleFor(x => x.Files)
                .Must(files => files == null || files.Count <= _settings.MaxBulkUploadCount)
                .WithMessage($"Maximum {_settings.MaxBulkUploadCount} files allowed per bulk upload")
                .When(x => x.Files != null);

            // Validate total size of all files
            RuleFor(x => x.Files)
                .Must(files => files == null || files.Sum(f => f.Length) <= _settings.MaxBulkUploadTotalSize)
                .WithMessage($"Total file size exceeds maximum allowed ({_settings.MaxBulkUploadTotalSize / (1024 * 1024)} MB)")
                .When(x => x.Files != null && x.Files.Any());
        }
    }
}
