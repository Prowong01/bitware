using FluentValidation;
using BuildLah.Lead.Models;
using BuildLah.Commons.Enums;

namespace BuildLah.Lead.Dtos.Validators
{
    public class UpdatePropertyRequestValidator : AbstractValidator<UpdatePropertyRequest>
    {
        public UpdatePropertyRequestValidator()
        {
            RuleFor(x => x.Id)
                .NotEqual(Guid.Empty)
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.PropertyName)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_NAME_REQ.ToString())
                .MaximumLength(256)
                .WithMessage(ErrorCode.ERR_NAME_MAXLENGTH.ToString());

            RuleFor(x => x.Address)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ADDRESSLINE1_REQ.ToString())
                .MaximumLength(512)
                .WithMessage(ErrorCode.ERR_ADDRESSLINE1_MAXLENGTH.ToString());

            RuleFor(x => x.Country)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_COUNTRY_REQ.ToString())
                .MaximumLength(100)
                .WithMessage(ErrorCode.ERR_COUNTRY_MAXLENGTH.ToString());

            RuleFor(x => x.PostCode)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_POSTALCODE_REQ.ToString())
                .MaximumLength(20)
                .WithMessage(ErrorCode.ERR_POSTALCODE_MAXLENGTH.ToString());

            RuleFor(x => x.City)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_CITY_REQ.ToString())
                .MaximumLength(100)
                .WithMessage(ErrorCode.ERR_CITY_MAXLENGTH.ToString());

            RuleFor(x => x.State)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_STATE_REQ.ToString())
                .MaximumLength(100)
                .WithMessage(ErrorCode.ERR_STATE_MAXLENGTH.ToString());
        }
    }
}