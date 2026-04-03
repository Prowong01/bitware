using BuildLah.Dashboard.Models;
using FluentValidation;

namespace BuildLah.Dashboard.Dtos.Validators
{
    public class CreatePersonalTaskRequestValidator : AbstractValidator<CreatePersonalTaskRequest>
    {
        public CreatePersonalTaskRequestValidator()
        {
            RuleFor(x => x.TaskName)
                .NotEmpty()
                .WithMessage("Task name is required")
                .MaximumLength(500)
                .WithMessage("Task name cannot exceed 500 characters");

            RuleFor(x => x.DisplayOrder)
                .GreaterThanOrEqualTo(0)
                .WithMessage("Display order must be non-negative");

            RuleFor(x => x.DueDateTime)
                .Must(date => !date.HasValue || date.Value > DateTime.MinValue)
                .WithMessage("Invalid due date time");
        }
    }
}
