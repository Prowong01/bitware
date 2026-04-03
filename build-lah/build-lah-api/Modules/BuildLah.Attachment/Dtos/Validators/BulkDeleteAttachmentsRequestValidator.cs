using FluentValidation;
using BuildLah.Attachment.Models;
using BuildLah.Commons.Enums;

namespace BuildLah.Attachment.Dtos.Validators
{
    public class BulkDeleteAttachmentsRequestValidator : AbstractValidator<BulkDeleteAttachmentsRequest>
    {
        private readonly AttachmentSettings _settings;

        public BulkDeleteAttachmentsRequestValidator(AttachmentSettings settings)
        {
            _settings = settings;

            RuleFor(x => x.AttachmentIds)
                .NotNull()
                .WithMessage(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString())
                .Must(ids => ids != null && ids.Any())
                .WithMessage("At least one attachment ID must be provided");

            RuleFor(x => x.AttachmentIds)
                .Must(ids => ids == null || ids.Count <= _settings.MaxBulkDeleteCount)
                .WithMessage($"Maximum {_settings.MaxBulkDeleteCount} attachments can be deleted at once")
                .When(x => x.AttachmentIds != null);

            RuleForEach(x => x.AttachmentIds)
                .NotEqual(Guid.Empty)
                .WithMessage("Invalid attachment ID: ID cannot be empty");
        }
    }
}
