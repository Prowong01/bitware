using FluentValidation;
using BuildLah.Commons.Enums;
using BuildLah.Attachment.Models;

namespace BuildLah.Attachment.Dtos.Validators
{
    public class BulkMoveAttachmentsRequestValidator : AbstractValidator<BulkMoveAttachmentsRequest>
    {
        private readonly AttachmentSettings _settings;

        public BulkMoveAttachmentsRequestValidator(AttachmentSettings settings)
        {
            _settings = settings;

            RuleFor(x => x.AttachmentIds)
                .NotNull()
                .WithMessage(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString())
                .Must(list => list != null && list.Count > 0)
                .WithMessage(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString())
                .Must(list => list == null || list.Count <= _settings.MaxBulkDeleteCount)
                .WithMessage($"Cannot move more than {_settings.MaxBulkDeleteCount} attachments at once");
        }
    }
}
