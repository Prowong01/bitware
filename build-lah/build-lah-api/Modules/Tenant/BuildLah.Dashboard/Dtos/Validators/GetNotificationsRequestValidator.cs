using BuildLah.Dashboard.Models;
using FluentValidation;

namespace BuildLah.Dashboard.Dtos.Validators
{
    public class GetNotificationsRequestValidator : AbstractValidator<GetNotificationsRequest>
    {
        public GetNotificationsRequestValidator()
        {
            RuleFor(x => x.Skip)
                .GreaterThanOrEqualTo(0)
                .WithMessage("Skip must be greater than or equal to 0");

            RuleFor(x => x.Take)
                .GreaterThan(0)
                .WithMessage("Take must be greater than 0")
                .LessThanOrEqualTo(100)
                .WithMessage("Take cannot exceed 100");
        }
    }
}
