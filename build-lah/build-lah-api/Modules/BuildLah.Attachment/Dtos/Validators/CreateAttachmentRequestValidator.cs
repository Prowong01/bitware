using FluentValidation;
using BuildLah.Attachment.Models;
using BuildLah.Commons.Enums;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using BuildLah.Attachment.Dtos;

namespace BuildLah.Attachment.Validators
{
    public class CreateAttachmentRequestValidator : AbstractValidator<CreateAttachmentRequest>
    {
        private readonly AttachmentSettings _attachmentSettings;

        public CreateAttachmentRequestValidator(AttachmentSettings attachmentSettings )
        {
            _attachmentSettings = attachmentSettings;

            RuleFor(x => x.File)
                .NotNull()
                .WithMessage(ErrorCode.ERR_FILE_REQ.ToString())
                .Must(file => file.Length > 0)
                .WithMessage(ErrorCode.ERR_FILE_EMPTY.ToString())
                .Must(file => file.Length <= _attachmentSettings.MaxFileSizeInBytes)
                .WithMessage(ErrorCode.ERR_FILE_SIZE_EXCEEDED.ToString())
                .Must(HasValidExtension)
                .WithMessage(ErrorCode.ERR_FILE_EXTENSION_INVALID.ToString());

            RuleFor(x => x.ReferenceId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_REFERENCE_ID_REQ.ToString());

            RuleFor(x => x.Module)
                .IsInEnum()
                .WithMessage(ErrorCode.ERR_MODULE_REQ.ToString());
        }

        private bool HasValidExtension(Microsoft.AspNetCore.Http.IFormFile file)
        {
            if (file == null) return false;

            var extension = Path.GetExtension(file.FileName)?.ToLowerInvariant();
            return _attachmentSettings.AllowedFileExtensions.Contains(extension);
        }
    }
}