using FluentValidation;
using BuildLah.Project.Models;
using BuildLah.Commons.Enums;
using System.Linq;
using Microsoft.AspNetCore.Http;

namespace BuildLah.Project.Validators
{
    public class CreateSiteUpdateFormRequestValidator : AbstractValidator<CreateSiteUpdateFormRequest>
    {
        public CreateSiteUpdateFormRequestValidator()
        {
            RuleFor(x => x.ProjectId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.ProjectManagerId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

        RuleFor(x => x.Status)
            .IsInEnum()
            .WithMessage(ErrorCode.ERR_ENUM_IS_NOT_VALID.ToString());

            RuleFor(x => x.Updates)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_INVALID_FIELD.ToString());

            RuleForEach(x => x.Updates).ChildRules(update =>
            {
                update.RuleFor(u => u.Files)
                    .NotEmpty()
                    .WithMessage(ErrorCode.ERR_INVALID_FIELD.ToString())
                    .Must(files => files != null && files.Any(f => f != null && f.Length > 0))
                    .WithMessage(ErrorCode.ERR_INVALID_FIELD.ToString());

                update.RuleFor(u => u.Remarks)
                    .MaximumLength(1000)
                    .WithMessage(ErrorCode.ERR_INVALID_FIELD.ToString());
            });
        }
    }
}

