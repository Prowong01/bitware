using FluentValidation;

namespace BuildLah.Project.Dtos.Validators
{
    public class UpdateCostEstimateRequestValidator : AbstractValidator<UpdateCostEstimateRequest>
    {
        public UpdateCostEstimateRequestValidator()
        {
            RuleFor(x => x.VendorQuoteReceived)
                .GreaterThanOrEqualTo(0).WithMessage("Vendor quote received must be greater than or equal to 0");
        }
    }
}
