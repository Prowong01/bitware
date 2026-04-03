using FluentValidation;
using BuildLah.Commons.Enums;
using System.Linq;

namespace BuildLah.Attachment.Dtos.Validators
{
    public class GetFolderContentsRequestValidator : AbstractValidator<GetFolderContentsRequest>
    {
        public GetFolderContentsRequestValidator()
        {
            // Either FolderId OR (ReferenceId + Module) must be provided
            RuleFor(x => x)
                .Must(x => x.FolderId.HasValue || (x.ReferenceId.HasValue && x.Module.HasValue))
                .WithMessage(ErrorCode.ERR_REQUEST_INCOMPLETE.ToString())
                .WithName("Request");

            RuleFor(x => x.ReferenceId)
                .NotEmpty()
                .When(x => !x.FolderId.HasValue)
                .WithMessage(ErrorCode.ERR_REFERENCE_ID_REQ.ToString());

            RuleFor(x => x.Module)
                .IsInEnum()
                .When(x => x.Module.HasValue)
                .WithMessage(ErrorCode.ERR_MODULE_REQ.ToString());

            // Pagination validation (using PagedRequest properties)
            RuleFor(x => x.Take)
                .GreaterThan(0)
                .LessThanOrEqualTo(100)
                .WithMessage(ErrorCode.ERR_PAGESIZE_INVALID.ToString());

            RuleFor(x => x.Skip)
                .GreaterThanOrEqualTo(0)
                .WithMessage(ErrorCode.ERR_INVALID_FIELD.ToString());

            RuleFor(x => x.CurrentPage)
                .GreaterThan(0)
                .When(x => x.CurrentPage > 0)
                .WithMessage(ErrorCode.ERR_INVALID_FIELD.ToString());
        }
    }
}
