using FluentValidation;
using BuildLah.Project.Models;
using BuildLah.Commons.Enums;

namespace BuildLah.Project.Dtos.Validators
{
    public class AddProjectAttachmentCommentRequestValidator : AbstractValidator<AddProjectAttachmentCommentRequest>
    {
        public AddProjectAttachmentCommentRequestValidator()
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

