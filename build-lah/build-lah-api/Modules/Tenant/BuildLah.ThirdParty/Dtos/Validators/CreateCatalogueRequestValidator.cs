using BuildLah.Commons.Enums;
using BuildLah.ThirdParty.Dtos.CreateCatalogue;
using FluentValidation;

namespace BuildLah.ThirdParty.Dtos.Validators
{
    public class CreateCatalogueRequestValidator : AbstractValidator<CreateCatalogueRequest>
    {
        public CreateCatalogueRequestValidator()
        {
            RuleFor(x => x.VendorSupplierId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_VENDOR_SUPPLIER_ID_REQ.ToString());

            RuleFor(x => x.Name)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_CATALOGUE_NAME_REQ.ToString())
                .MaximumLength(200)
                .WithMessage(ErrorCode.ERR_CATALOGUE_NAME_MAXLENGTH.ToString());

            RuleFor(x => x.File)
                .NotNull()
                .WithMessage(ErrorCode.ERR_CATALOGUE_FILE_REQ.ToString());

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
