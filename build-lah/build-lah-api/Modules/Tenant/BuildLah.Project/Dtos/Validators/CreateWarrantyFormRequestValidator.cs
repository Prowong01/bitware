using FluentValidation;
using BuildLah.Project.Models;
using BuildLah.Commons.Enums;

namespace BuildLah.Project.Validators
{
    public class CreateWarrantyFormRequestValidator : AbstractValidator<CreateWarrantyFormRequest>
    {
        public CreateWarrantyFormRequestValidator()
        {
            RuleFor(x => x.ProjectId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.ConsultantUserId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.ClientName)
                .MaximumLength(500)
                .WithMessage(ErrorCode.ERR_NAME_MAXLENGTH.ToString());

            RuleFor(x => x.ContactName)
                .MaximumLength(500)
                .WithMessage(ErrorCode.ERR_NAME_MAXLENGTH.ToString());

            RuleFor(x => x.ContactAddress)
                .MaximumLength(1000)
                .WithMessage(ErrorCode.ERR_NAME_MAXLENGTH.ToString());

            RuleFor(x => x.ProjectCode)
                .MaximumLength(255)
                .WithMessage(ErrorCode.ERR_NAME_MAXLENGTH.ToString());

            RuleFor(x => x.RequiredWorkingDays)
                .GreaterThanOrEqualTo(0)
                .WithMessage(ErrorCode.ERR_INVALID_FIELD.ToString());

            RuleFor(x => x.DateOfHandover)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_INVALID_FIELD.ToString());

            RuleFor(x => x.WarrantyValidUntilDate)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_INVALID_FIELD.ToString())
                .GreaterThan(x => x.DateOfHandover)
                .WithMessage(ErrorCode.ERR_INVALID_FIELD.ToString());
        }
    }
}

