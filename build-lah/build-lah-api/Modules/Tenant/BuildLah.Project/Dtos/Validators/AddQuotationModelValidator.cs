using FluentValidation;
using BuildLah.Project.Models;

namespace BuildLah.Project.Validators
{
    public class AddQuotationModelValidator : AbstractValidator<AddQuotationRequestModel>
    {
        public AddQuotationModelValidator()
        {
            RuleFor(x => x.LeadId).NotEmpty();
            RuleFor(x => x.Date).NotEmpty();
            RuleFor(x => x.Remarks).MaximumLength(500);
            RuleFor(x => x.PaymentTermId).NotEmpty();
            //RuleFor(x => x.BankDetailsId).NotEmpty();
            RuleForEach(x => x.Rows).SetValidator(new QuotationRowValidator());
        }
    }

    public class QuotationRowValidator : AbstractValidator<QuotationRow>
    {
        public QuotationRowValidator()
        {
            RuleFor(x => x.ItemName).MaximumLength(100);
            RuleFor(x => x.Description).MaximumLength(500);
            RuleFor(x => x.DiscountAmount).GreaterThanOrEqualTo(0).When(x => !x.IsSubHeading);
            RuleFor(x => x.DiscountPercentage).InclusiveBetween(0, 100).When(x => !x.IsSubHeading);
            RuleFor(x => x.TaxPercentage).InclusiveBetween(0, 100).When(x => !x.IsSubHeading);
            RuleFor(x => x.Amount).GreaterThanOrEqualTo(0).When(x => !x.IsSubHeading);
        }
    }
}