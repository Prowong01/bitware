using FluentValidation;
using BuildLah.Project.Models;
using BuildLah.Commons.Enums;

namespace BuildLah.Project.Validators
{
    public class AddProjectCommentRequestValidator : AbstractValidator<AddProjectCommentRequest>
    {
        public AddProjectCommentRequestValidator()
        {
            RuleFor(x => x.ProjectId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.Comment)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_FEEDBACK_COMMENT_REQ.ToString())
                .MaximumLength(4000)
                .WithMessage(ErrorCode.ERR_FEEDBACK_COMMENT_MAXLENGTH.ToString());

            RuleForEach(x => x.MentionedUserIds)
                .NotEmpty()
                .When(x => x.MentionedUserIds != null && x.MentionedUserIds.Any())
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());
        }
    }
}

