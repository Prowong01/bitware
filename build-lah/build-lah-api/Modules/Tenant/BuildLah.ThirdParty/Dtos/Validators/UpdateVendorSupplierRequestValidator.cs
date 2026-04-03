using FluentValidation;
using BuildLah.Library.Helper;
using BuildLah.ThirdParty.Dtos.UpdateVendorSupplier;
using BuildLah.ThirdParty.Models;
using BuildLah.Commons.Enums;

namespace BuildLah.ThirdParty.Dtos.Validators
{
    public class UpdateVendorSupplierRequestValidator : AbstractValidator<UpdateVendorSupplierRequest>
    {
        public UpdateVendorSupplierRequestValidator()
        {
            RuleFor(x => x.Id)
                .NotEqual(Guid.Empty)
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.Type)
                .IsInEnum()
                .WithMessage(ErrorCode.ERR_THIRDPARTY_TYPE_REQ.ToString());

            RuleFor(x => x.ContactPerson)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_CONTACTPERSON_REQ.ToString())
                .MaximumLength(100)
                .WithMessage(ErrorCode.ERR_CONTACTPERSON_MAXLENGTH.ToString());

            RuleFor(x => x.CountryCode)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_COUNTRYCODE_REQ.ToString())
                .Must(PhoneNumberHelper.IsSupportedCountryCode)
                .WithMessage(ErrorCode.ERR_INVALID_COUNTRYCODE.ToString());

            RuleFor(x => x.PhoneNumber)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_PHONENUMBER_REQ.ToString());

            RuleFor(x => x)
                .Must(x => PhoneNumberHelper.IsValidPhoneNumber(x.PhoneNumber, x.CountryCode))
                .WithMessage(ErrorCode.ERR_PHONENUMBER_INVALID.ToString())
                .When(x => !string.IsNullOrEmpty(x.PhoneNumber) && !string.IsNullOrEmpty(x.CountryCode));

            RuleFor(x => x.CompanyName)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_COMPANYNAME_REQ.ToString())
                .MaximumLength(200)
                .WithMessage(ErrorCode.ERR_COMPANYNAME_MAXLENGTH.ToString());

            RuleFor(x => x.AddressLine1)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ADDRESSLINE1_REQ.ToString())
                .MaximumLength(500)
                .WithMessage(ErrorCode.ERR_ADDRESSLINE1_MAXLENGTH.ToString());

            RuleFor(x => x.AddressLine2)
                .MaximumLength(500)
                .WithMessage(ErrorCode.ERR_ADDRESSLINE2_MAXLENGTH.ToString())
                .When(x => !string.IsNullOrEmpty(x.AddressLine2));

            RuleFor(x => x.PostalCode)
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

            RuleFor(x => x.Country)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_COUNTRY_REQ.ToString())
                .MaximumLength(100)
                .WithMessage(ErrorCode.ERR_COUNTRY_MAXLENGTH.ToString());

            RuleFor(x => x.Bank)
                .IsInEnum()
                .WithMessage(ErrorCode.ERR_BANK_REQ.ToString());

            RuleFor(x => x.AccountNumber)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ACCOUNTNUMBER_REQ.ToString())
                .MaximumLength(50)
                .WithMessage(ErrorCode.ERR_ACCOUNTNUMBER_MAXLENGTH.ToString());

            RuleFor(x => x.AccountName)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ACCOUNTNAME_REQ.ToString())
                .MaximumLength(200)
                .WithMessage(ErrorCode.ERR_ACCOUNTNAME_MAXLENGTH.ToString());

            RuleFor(x => x.Remarks)
                .MaximumLength(1000)
                .WithMessage(ErrorCode.ERR_REMARKS_MAXLENGTH.ToString())
                .When(x => !string.IsNullOrEmpty(x.Remarks));

            RuleFor(x => x.CategoryIds)
                .NotNull()
                .WithMessage(ErrorCode.ERR_CATEGORYIDS_REQ.ToString())
                .Must(ids => ids.Any())
                .WithMessage(ErrorCode.ERR_CATEGORYIDS_SELECTION_REQ.ToString())
                .Must(ids => ids.All(id => id != Guid.Empty))
                .WithMessage(ErrorCode.ERR_CATEGORYIDS_INVALID.ToString());
        }
    }
}