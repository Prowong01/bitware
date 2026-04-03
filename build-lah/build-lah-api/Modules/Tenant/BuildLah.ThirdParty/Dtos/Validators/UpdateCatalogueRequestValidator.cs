using BuildLah.Commons.Enums;
using BuildLah.ThirdParty.Dtos.UpdateCatalogue;
using FluentValidation;

namespace BuildLah.ThirdParty.Dtos.Validators
{
    public class UpdateCatalogueRequestValidator : AbstractValidator<UpdateCatalogueRequest>
    {
        public UpdateCatalogueRequestValidator()
        {
            RuleFor(x => x.Id)
                .NotEmpty()
                .WithMessage("Catalogue ID is required");

            RuleFor(x => x.Name)
                .NotEmpty()
                .WithMessage("Catalogue name is required")
                .MaximumLength(200)
                .WithMessage("Catalogue name cannot exceed 200 characters");

            // File is optional for updates - only validate if provided
            RuleFor(x => x.File)
                .Must(BeValidFile)
                .WithMessage(ErrorCode.ERR_CATALOGUE_INVALID_FILE_TYPE.ToString())
                .When(x => x.File != null);

            RuleFor(x => x.File)
                .Must(file => file.Length <= 1024L * 1024L * 1024L) // 1GB
                .WithMessage(ErrorCode.ERR_CATALOGUE_FILE_TOO_LARGE.ToString())
                .When(x => x.File != null);
        }

        private bool BeValidFile(Microsoft.AspNetCore.Http.IFormFile file)
        {
            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".pdf" };
            var extension = System.IO.Path.GetExtension(file.FileName).ToLower();
            return allowedExtensions.Contains(extension);
        }
    }
}
