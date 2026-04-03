using BuildLah.Attachment.Dtos;
using BuildLah.Commons.Enums;
using FluentValidation;

public class GetAttachmentListRequestValidator : AbstractValidator<GetAttachmentListRequest>
{
    public GetAttachmentListRequestValidator()
    {
        RuleFor(x => x.ReferenceId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_REFERENCE_ID_REQ.ToString());

        RuleFor(x => x.Module)
            .IsInEnum()
            .WithMessage(ErrorCode.ERR_MODULE_REQ.ToString());
    }
}