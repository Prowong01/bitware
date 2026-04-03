using BuildLah.Commons.Enums;
using FluentValidation;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Authentication.Dtos.Validators
{
    internal class DeviceRegisterRequestValidator : AbstractValidator<DeviceRegisterRequest>
    {
        public DeviceRegisterRequestValidator()
        {
            RuleFor(x => x.DeviceNo)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_DEVICENO_REQ.ToString());
            RuleFor(x => x.DeviceType)
                .IsInEnum()
                .WithMessage(ErrorCode.ERR_INVALID_DEVICE_TYPE.ToString());
        }
    }
}
