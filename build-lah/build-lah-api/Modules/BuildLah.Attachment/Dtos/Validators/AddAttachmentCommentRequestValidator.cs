using FluentValidation;
using BuildLah.Attachment.Models;
using BuildLah.Commons.Enums;

namespace BuildLah.Attachment.Dtos.Validators
{
    public class AddAttachmentCommentRequestValidator : AbstractValidator<AddAttachmentCommentRequest>
    {
        public AddAttachmentCommentRequestValidator()
        {
            RuleFor(x => x.AttachmentId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.Comment)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_FEEDBACK_COMMENT_REQ.ToString())
                .MaximumLength(4000)
                .WithMessage(ErrorCode.ERR_FEEDBACK_COMMENT_MAXLENGTH.ToString());
        }
    }
}

