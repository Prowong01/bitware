using BuildLah.Commons.Enums;
using BuildLah.ThirdParty.Dtos.BulkDeleteCatalogues;
using FluentValidation;

namespace BuildLah.ThirdParty.Dtos.Validators
{
    public class BulkDeleteCataloguesRequestValidator : AbstractValidator<BulkDeleteCataloguesRequest>
    {
        public BulkDeleteCataloguesRequestValidator()
        {
            RuleFor(x => x.CatalogueIds)
                .NotNull()
                .WithMessage(ErrorCode.ERR_CATALOGUE_IDS_REQ.ToString())
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_CATALOGUE_IDS_REQ.ToString());

            RuleFor(x => x.CatalogueIds)
                .Must(ids => ids.Count > 0)
                .WithMessage(ErrorCode.ERR_CATALOGUE_IDS_REQ.ToString())
                .When(x => x.CatalogueIds != null);
        }
    }
}
