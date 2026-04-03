using FluentValidation;
using BuildLah.Project.Models;
using BuildLah.Commons.Enums;

namespace BuildLah.Project.Validators
{
    public class AddProjectPaymentTimelineModelValidator : AbstractValidator<AddProjectPaymentTimelineModel>
    {
        public AddProjectPaymentTimelineModelValidator()
        {
            RuleFor(x => x.ProjectId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.ProjectPaymentTermStageId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.Description)
                .MaximumLength(1000)
                .WithMessage(ErrorCode.ERR_NAME_MAXLENGTH.ToString());

            RuleFor(x => x.Status)
                .IsInEnum()
                .WithMessage(ErrorCode.ERR_INVALID_FIELD.ToString());

            RuleFor(x => x.Remark)
                .MaximumLength(2000)
                .WithMessage(ErrorCode.ERR_NAME_MAXLENGTH.ToString());
        }
    }
}

