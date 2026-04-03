using BuildLah.Commons.Enums;
using BuildLah.Dashboard.Models;
using FluentValidation;

namespace BuildLah.Dashboard.Dtos.Validators
{
    public class CreatePersonalNoteValidator : AbstractValidator<CreatePersonalNoteRequest>
    {
        public CreatePersonalNoteValidator()
        {
            RuleFor(x => x.Title)
                .NotEmpty()
                .MaximumLength(255);

            RuleFor(x => x.Content)
                .NotEmpty();
        }
    }
}
