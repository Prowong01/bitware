using BuildLah.Commons.Enums;
using FluentValidation;

namespace BuildLah.Tenant.Dtos.Validators
{
    public class CreateCompanyBankDetailsRequestValidator : AbstractValidator<CreateCompanyBankDetailsRequest>
    {
        public CreateCompanyBankDetailsRequestValidator()
        {
            RuleFor(x => x.BankName)
                .NotEmpty()
                .WithErrorCode(ErrorCode.ERR_BANK_REQ.ToString())
                .WithMessage(ErrorCode.ERR_BANK_REQ.ToString())
                .MaximumLength(200)
                .WithErrorCode(ErrorCode.ERR_BANK_MAXLENGTH.ToString())
                .WithMessage(ErrorCode.ERR_BANK_MAXLENGTH.ToString());

            RuleFor(x => x.AccountName)
                .NotEmpty()
                .WithErrorCode(ErrorCode.ERR_ACCOUNTNAME_REQ.ToString())
                .WithMessage(ErrorCode.ERR_ACCOUNTNAME_REQ.ToString())
                .MaximumLength(200)
                .WithErrorCode(ErrorCode.ERR_ACCOUNTNAME_MAXLENGTH.ToString())
                .WithMessage(ErrorCode.ERR_ACCOUNTNAME_MAXLENGTH.ToString());

            RuleFor(x => x.AccountNumber)
                .NotEmpty()
                .WithErrorCode(ErrorCode.ERR_ACCOUNTNUMBER_REQ.ToString())
                .WithMessage(ErrorCode.ERR_ACCOUNTNUMBER_REQ.ToString())
                .MaximumLength(50)
                .WithErrorCode(ErrorCode.ERR_ACCOUNTNUMBER_MAXLENGTH.ToString())
                .WithMessage(ErrorCode.ERR_ACCOUNTNUMBER_MAXLENGTH.ToString());
        }
    }
}
