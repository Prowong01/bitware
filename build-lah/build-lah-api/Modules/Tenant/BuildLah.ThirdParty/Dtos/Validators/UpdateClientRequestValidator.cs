using FluentValidation;
using BuildLah.Library.Helper;
using BuildLah.ThirdParty.Dtos.UpdateClient;
using BuildLah.Commons.Enums;

namespace BuildLah.ThirdParty.Dtos.Validators
{
    public class UpdateClientRequestValidator : AbstractValidator<UpdateClientRequest>
    {
        public UpdateClientRequestValidator()
        {
            RuleFor(x => x.Id)
                .NotEqual(Guid.Empty)
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.Name)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_FULLNAME_REQ.ToString());

            RuleFor(x => x.Ic)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_IDENTITYNO_REQ.ToString());

            RuleFor(x => x.Email)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_EMAIL_REQ.ToString())
                .EmailAddress()
                .WithMessage(ErrorCode.ERR_EMAIL_INVALID_FORMAT.ToString());

            RuleFor(x => x.PhoneNumber)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_PHONENUMBER_REQ.ToString());

            RuleFor(x => x.CountryCode)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_COUNTRYCODE_REQ.ToString())
                .Must(PhoneNumberHelper.IsSupportedCountryCode)
                .WithMessage(ErrorCode.ERR_INVALID_COUNTRYCODE.ToString());

            RuleFor(x => x)
                .Must(x => PhoneNumberHelper.IsValidPhoneNumber(x.PhoneNumber, x.CountryCode))
                .WithMessage(ErrorCode.ERR_PHONENUMBER_INVALID.ToString())
                .When(x => !string.IsNullOrEmpty(x.PhoneNumber) && !string.IsNullOrEmpty(x.CountryCode));
        }
    }
}