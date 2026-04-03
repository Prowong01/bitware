using FluentValidation;

namespace BuildLah.Inventory.Dtos.Validators
{
    public class BatchUploadCategoryRequestValidator : AbstractValidator<BatchUploadCategoryRequest>
    {
        public BatchUploadCategoryRequestValidator()
        {
            RuleFor(x => x.File)
                .NotNull()
                .WithMessage("File is required");

            RuleFor(x => x.File.Length)
                .GreaterThan(0)
                .When(x => x.File != null)
                .WithMessage("File cannot be empty");

            RuleFor(x => x.File.FileName)
                .Must(fileName => fileName.EndsWith(".xlsx") || fileName.EndsWith(".xls"))
                .When(x => x.File != null)
                .WithMessage("Only Excel files (.xlsx, .xls) are allowed");
        }
    }
}
