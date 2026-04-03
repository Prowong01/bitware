using FluentValidation;
using BuildLah.Project.Models;
using BuildLah.Commons.Enums;

namespace BuildLah.Project.Validators
{
    public class UpdateProjectHandlersRequestValidator : AbstractValidator<UpdateProjectHandlersRequest>
    {
        public UpdateProjectHandlersRequestValidator()
        {
            RuleFor(x => x.ProjectId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.HandlerUserIds)
                .NotNull()
                .WithMessage(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString());
        }
    }
}

