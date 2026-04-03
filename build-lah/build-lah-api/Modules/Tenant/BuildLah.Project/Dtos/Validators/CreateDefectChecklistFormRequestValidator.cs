using BuildLah.Attachment.Models;
using BuildLah.Commons.Enums;
using BuildLah.Project.Models;
using FluentValidation;
using System.Linq;

namespace BuildLah.Project.Validators
{
    public class UpsertDefectChecklistFormRequestValidator : AbstractValidator<UpsertDefectChecklistFormRequest>
    {
        private readonly AttachmentSettings _attachmentSettings;

        public UpsertDefectChecklistFormRequestValidator(AttachmentSettings attachmentSettings)
        {
            _attachmentSettings = attachmentSettings;

            RuleFor(x => x.ProjectId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.ProjectName)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_NAME_REQ.ToString())
                .MaximumLength(255)
                .WithMessage(ErrorCode.ERR_NAME_MAXLENGTH.ToString());

            RuleFor(x => x.Checklist)
                .NotEmpty()
                .When(x => x.Status != FormStatus.Draft)
                .WithMessage(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString());

            RuleForEach(x => x.Checklist)
                .SetValidator((request, item) => new UpsertDefectChecklistItemValidator(_attachmentSettings, request.Status == FormStatus.Draft));
        }
    }

    public class UpsertDefectChecklistItemValidator : AbstractValidator<UpsertDefectChecklistItem>
    {
        public UpsertDefectChecklistItemValidator(AttachmentSettings attachmentSettings, bool isDraft)
        {
            RuleFor(c => c.ChecklistName)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_NAME_REQ.ToString())
                .MaximumLength(500)
                .WithMessage(ErrorCode.ERR_NAME_MAXLENGTH.ToString())
                .When(_ => !isDraft);

            RuleFor(c => c.ChecklistStatus)
                .NotNull()
                .WithMessage(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString())
                .When(_ => !isDraft)
                .DependentRules(() =>
                {
                    RuleFor(c => c.ChecklistStatus)
                        .IsInEnum()
                        .WithMessage(ErrorCode.ERR_ENUM_IS_NOT_VALID.ToString());
                });

            RuleFor(c => c.ChecklistStatus)
                .IsInEnum()
                .When(c => c.ChecklistStatus.HasValue && isDraft)
                .WithMessage(ErrorCode.ERR_ENUM_IS_NOT_VALID.ToString());

            RuleFor(c => c.BeforeAttachments)
                .Must(files => files == null || files.All(file => file == null || file.Length > 0))
                .WithMessage(ErrorCode.ERR_FILE_EMPTY.ToString());

            RuleFor(c => c.AfterAttachments)
                .Must(files => files == null || files.All(file => file == null || file.Length > 0))
                .WithMessage(ErrorCode.ERR_FILE_EMPTY.ToString());

            RuleFor(c => c)
                .Must(c => GetTotalBeforeCount(c) > 0)
                .WithMessage(ErrorCode.ERR_FILE_REQ.ToString())
                .When(_ => !isDraft);

            RuleFor(c => c)
                .Must(c => GetTotalAfterCount(c) > 0)
                .WithMessage(ErrorCode.ERR_FILE_REQ.ToString())
                .When(_ => !isDraft);

            RuleForEach(c => c.BeforeAttachments)
                .Cascade(CascadeMode.Stop)
                .NotNull()
                .WithMessage(ErrorCode.ERR_FILE_REQ.ToString())
                .Must(file => file.Length > 0)
                .WithMessage(ErrorCode.ERR_FILE_EMPTY.ToString())
                .Must(file => file.Length <= attachmentSettings.MaxFileSizeInBytes)
                .WithMessage(ErrorCode.ERR_FILE_SIZE_EXCEEDED.ToString());

            RuleForEach(c => c.AfterAttachments)
                .Cascade(CascadeMode.Stop)
                .NotNull()
                .WithMessage(ErrorCode.ERR_FILE_REQ.ToString())
                .Must(file => file.Length > 0)
                .WithMessage(ErrorCode.ERR_FILE_EMPTY.ToString())
                .Must(file => file.Length <= attachmentSettings.MaxFileSizeInBytes)
                .WithMessage(ErrorCode.ERR_FILE_SIZE_EXCEEDED.ToString());
        }

        private static int GetTotalBeforeCount(UpsertDefectChecklistItem item)
        {
            var existing = item.BeforeExisting?.Count ?? 0;
            var uploads = item.BeforeAttachments?.Count(file => file != null && file.Length > 0) ?? 0;
            return existing + uploads;
        }

        private static int GetTotalAfterCount(UpsertDefectChecklistItem item)
        {
            var existing = item.AfterExisting?.Count ?? 0;
            var uploads = item.AfterAttachments?.Count(file => file != null && file.Length > 0) ?? 0;
            return existing + uploads;
        }
    }
}
