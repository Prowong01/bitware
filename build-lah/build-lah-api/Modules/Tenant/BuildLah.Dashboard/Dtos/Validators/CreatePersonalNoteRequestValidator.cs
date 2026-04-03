using BuildLah.Dashboard.Models;
using FluentValidation;

namespace BuildLah.Dashboard.Dtos.Validators
{
    public class CreatePersonalNoteRequestValidator : AbstractValidator<CreatePersonalNoteRequest>
    {
        public CreatePersonalNoteRequestValidator()
        {
            RuleFor(x => x.Title)
                .NotEmpty()
                .WithMessage("Note title is required")
                .MaximumLength(255)
                .WithMessage("Note title cannot exceed 255 characters");

            RuleFor(x => x.Content)
                .NotEmpty()
                .WithMessage("Note content is required");
        }
    }
}
