using FluentValidation;
using BuildLah.Commons.Enums;

namespace BuildLah.Attachment.Dtos.Validators
{
    public class GetFolderTreeRequestValidator : AbstractValidator<GetFolderTreeRequest>
    {
        public GetFolderTreeRequestValidator()
        {
            RuleFor(x => x.ReferenceId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_REFERENCE_ID_REQ.ToString());

            RuleFor(x => x.Module)
                .IsInEnum()
                .WithMessage(ErrorCode.ERR_MODULE_REQ.ToString());
        }
    }
}
