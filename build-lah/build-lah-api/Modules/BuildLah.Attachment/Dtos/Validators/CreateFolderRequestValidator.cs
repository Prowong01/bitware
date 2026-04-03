using FluentValidation;
using BuildLah.Commons.Enums;
using System.Text.RegularExpressions;

namespace BuildLah.Attachment.Dtos.Validators
{
    public class CreateFolderRequestValidator : AbstractValidator<CreateFolderRequest>
    {
        public CreateFolderRequestValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_FOLDER_NAME_REQUIRED.ToString())
                .MaximumLength(255)
                .WithMessage(ErrorCode.ERR_FOLDER_NAME_TOO_LONG.ToString())
                .Must(BeValidFolderName)
                .WithMessage(ErrorCode.ERR_FOLDER_NAME_INVALID.ToString());

            RuleFor(x => x.ReferenceId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_REFERENCE_ID_REQ.ToString());

            RuleFor(x => x.Module)
                .IsInEnum()
                .WithMessage(ErrorCode.ERR_MODULE_REQ.ToString());

            RuleFor(x => x.Color)
                .Matches(@"^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$")
                .When(x => !string.IsNullOrEmpty(x.Color))
                .WithMessage(ErrorCode.ERR_FOLDER_COLOR_INVALID.ToString());
        }

        /// <summary>
        /// Validates that folder name doesn't contain invalid filesystem characters
        /// </summary>
        private bool BeValidFolderName(string name)
        {
            if (string.IsNullOrWhiteSpace(name))
                return false;

            // Disallow invalid filesystem characters
            var invalidChars = new[] { '/', '\\', ':', '*', '?', '"', '<', '>', '|' };

            // Return true if NO invalid chars found
            return name.IndexOfAny(invalidChars) == -1;
        }
    }
}
