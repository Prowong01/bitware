using FluentValidation;
using BuildLah.Lead.Models;
using BuildLah.Commons.Enums;
using BuildLah.ThirdParty.Dtos.Validators;

namespace BuildLah.Lead.Dtos.Validators
{
    public class UpdateLeadRequestValidator : AbstractValidator<UpdateLeadRequest>
    {
        public UpdateLeadRequestValidator()
        {
            RuleFor(x => x.Id)
                .NotEqual(Guid.Empty)
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.Source)
                .IsInEnum()
                .WithMessage(ErrorCode.ERR_ENUM_IS_NOT_VALID.ToString());

            RuleFor(x => x.PropertyType)
                .IsInEnum()
                .WithMessage(ErrorCode.ERR_ENUM_IS_NOT_VALID.ToString());

            RuleFor(x => x.Property)
                .NotNull()
                .WithMessage(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString())
                .SetValidator(new UpdatePropertyRequestValidator());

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
                .SetValidator(new UpdateClientRequestValidator());
        }
    }
}