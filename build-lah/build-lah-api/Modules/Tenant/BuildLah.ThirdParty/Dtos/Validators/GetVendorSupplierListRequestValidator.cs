using FluentValidation;
using BuildLah.ThirdParty.Dtos.GetVendorSupplierList;
using BuildLah.Commons.Enums;

namespace BuildLah.ThirdParty.Dtos.Validators
{
    public class GetVendorSupplierListRequestValidator : AbstractValidator<GetVendorSupplierListRequest>
    {
        public GetVendorSupplierListRequestValidator()
        {
            RuleFor(x => x.Keywords)
                .MaximumLength(100)
                .WithMessage(ErrorCode.ERR_SEARCHTERM_MAXLENGTH.ToString());
        }
    }
}