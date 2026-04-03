using BuildLah.Commons.Enums;
using FluentValidation;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Authentication.Dtos.Validators
{
    internal class TenantLoginRequestValidator : AbstractValidator<TenantLoginRequest>
    {
        public TenantLoginRequestValidator()
        {
            RuleFor(x => x.Email)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_EMAIL_REQ.ToString());
            RuleFor(x => x.Password)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_PASSWORD_REQ.ToString());
            RuleFor(x => x.Device)
                .NotNull()
                .WithMessage(ErrorCode.ERR_DEVICE_REQ.ToString())
                .SetValidator(new DeviceRegisterRequestValidator());
        }
    }
}
