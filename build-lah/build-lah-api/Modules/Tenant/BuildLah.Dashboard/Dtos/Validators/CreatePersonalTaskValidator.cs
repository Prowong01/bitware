using BuildLah.Commons.Enums;
using BuildLah.Dashboard.Models;
using FluentValidation;

namespace BuildLah.Dashboard.Dtos.Validators
{
    public class CreatePersonalTaskValidator : AbstractValidator<CreatePersonalTaskRequest>
    {
        public CreatePersonalTaskValidator()
        {
            RuleFor(x => x.TaskName)
                .NotEmpty()
                .MaximumLength(500);
        }
    }
}
