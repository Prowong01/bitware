using FluentValidation;
using BuildLah.Lead.Models;
using BuildLah.Commons.Enums;
using BuildLah.ThirdParty.Dtos.Validators;

namespace BuildLah.Lead.Dtos.Validators
{
    public class CreateLeadRequestValidator : AbstractValidator<CreateLeadRequest>
    {
        public CreateLeadRequestValidator()
        {
            RuleFor(x => x.Source)
                .IsInEnum()
                .WithMessage(ErrorCode.ERR_ENUM_IS_NOT_VALID.ToString());

            RuleFor(x => x.PropertyType)
                .IsInEnum()
                .WithMessage(ErrorCode.ERR_ENUM_IS_NOT_VALID.ToString());

            RuleFor(x => x.Property)
                .NotNull()
                .WithMessage(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString())
                .SetValidator(new CreatePropertyRequestValidator());

            RuleFor(x => x.Budget)
                .GreaterThan(0)
                .WithMessage(ErrorCode.ERR_INVALID_QUANTITY.ToString());

            RuleFor(x => x.Status)
                .IsInEnum()
                .WithMessage(ErrorCode.ERR_ENUM_IS_NOT_VALID.ToString());

            RuleFor(x => x.Remark)
                .MaximumLength(2000)
                .WithMessage(ErrorCode.ERR_REMARKS_MAXLENGTH.ToString())
                .When(x => !string.IsNullOrEmpty(x.Remark));

            RuleFor(x => x.HandlerId)
                .NotEqual(Guid.Empty)
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.Client)
                .NotNull()
                .WithMessage(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString())
                .SetValidator(new CreateClientRequestValidator());
        }
    }
}