using FluentValidation;
using BuildLah.Project.Models;
using BuildLah.Commons.Enums;

namespace BuildLah.Project.Validators
{
    public class CreateProjectTaskBoardRequestValidator : AbstractValidator<CreateProjectTaskBoardRequest>
    {
        public CreateProjectTaskBoardRequestValidator()
        {
            RuleFor(x => x.ProjectId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.TaskBoardName)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_PROJECT_TASK_BOARD_NAME_REQUIRED.ToString())
                .MaximumLength(255)
                .WithMessage(ErrorCode.ERR_PROJECT_TASK_BOARD_NAME_TOO_LONG.ToString());
        }
    }
}

