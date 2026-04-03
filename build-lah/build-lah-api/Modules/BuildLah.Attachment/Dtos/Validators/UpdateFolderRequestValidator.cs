using FluentValidation;
using BuildLah.Commons.Enums;

namespace BuildLah.Attachment.Dtos.Validators
{
    public class UpdateFolderRequestValidator : AbstractValidator<UpdateFolderRequest>
    {
        public UpdateFolderRequestValidator()
        {
            RuleFor(x => x.Name)
                .MaximumLength(255)
                .When(x => !string.IsNullOrEmpty(x.Name))
                .WithMessage(ErrorCode.ERR_FOLDER_NAME_TOO_LONG.ToString())
                .Must(BeValidFolderName)
                .When(x => !string.IsNullOrEmpty(x.Name))
                .WithMessage(ErrorCode.ERR_FOLDER_NAME_INVALID.ToString());

            RuleFor(x => x.Color)
                .Matches(@"^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$")
                .When(x => !string.IsNullOrEmpty(x.Color))
                .WithMessage(ErrorCode.ERR_FOLDER_COLOR_INVALID.ToString());

            RuleFor(x => x)
                .Must(x => !string.IsNullOrEmpty(x.Name) ||
                          !string.IsNullOrEmpty(x.Color) ||
                          x.ContentCategory != null ||
                          x.IsPinned.HasValue ||
                          x.DisplayOrder.HasValue)
                .WithMessage(ErrorCode.ERR_FOLDER_UPDATE_NO_CHANGES.ToString());
        }

        /// <summary>
        /// Validates that folder name doesn't contain invalid filesystem characters
        /// </summary>
        private bool BeValidFolderName(string name)
        {
            if (string.IsNullOrWhiteSpace(name))
                return false;

            var invalidChars = new[] { '/', '\\', ':', '*', '?', '"', '<', '>', '|' };
            return name.IndexOfAny(invalidChars) == -1;
        }
    }
}
