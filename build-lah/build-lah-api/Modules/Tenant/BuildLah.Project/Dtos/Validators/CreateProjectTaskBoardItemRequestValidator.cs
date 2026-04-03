using FluentValidation;
using BuildLah.Project.Models;
using BuildLah.Commons.Enums;
using System.Linq;

namespace BuildLah.Project.Validators
{
    public class CreateProjectTaskBoardItemRequestValidator : AbstractValidator<CreateProjectTaskBoardItemRequest>
    {
        public CreateProjectTaskBoardItemRequestValidator()
        {
            RuleFor(x => x.TaskBoardId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.DisplayOrder)
                .GreaterThanOrEqualTo(0)
                .WithMessage(ErrorCode.ERR_INVALID_FIELD.ToString());

            // If it's a header, HeaderText is required
            RuleFor(x => x.HeaderText)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_NAME_REQ.ToString())
                .MaximumLength(255)
                .WithMessage(ErrorCode.ERR_NAME_MAXLENGTH.ToString())
                .When(x => x.IsHeader);

            // If it's a task, TaskName is required
            RuleFor(x => x.TaskName)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_NAME_REQ.ToString())
                .MaximumLength(500)
                .WithMessage(ErrorCode.ERR_NAME_MAXLENGTH.ToString())
                .When(x => !x.IsHeader);

            // Validate assignee user IDs if provided (only for tasks, not headers)
            RuleForEach(x => x.AssigneeUserIds)
                .NotEqual(Guid.Empty)
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString())
                .When(x => !x.IsHeader && x.AssigneeUserIds != null && x.AssigneeUserIds.Any());

            // Validate no duplicate assignee user IDs
            RuleFor(x => x.AssigneeUserIds)
                .Must(ids => ids == null || ids.Distinct().Count() == ids.Count)
                .WithMessage("Duplicate assignee user IDs are not allowed")
                .When(x => !x.IsHeader && x.AssigneeUserIds != null && x.AssigneeUserIds.Any());
        }
    }
}

