using BuildLah.Commons.Enums;
using BuildLah.Project.Dtos;
using BuildLah.Project.Models;
using FluentValidation;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;

namespace BuildLah.Project.Validators
{
    public class UpdatePaymentTermRequestValidator : AbstractValidator<UpdatePaymentTermRequest>
    {
        private readonly PaymentTermSettings _settings;

        public UpdatePaymentTermRequestValidator(IOptions<PaymentTermSettings> settings)
        {
            _settings = settings.Value;

            RuleFor(x => x.Name)
                .NotEmpty()
                .WithErrorCode(ErrorCode.ERR_PAYMENT_TERM_NAME_REQUIRED.ToString())
                .WithMessage("Payment Term name is required.")
                .MaximumLength(255)
                .WithErrorCode(ErrorCode.ERR_PAYMENT_TERM_NAME_TOO_LONG.ToString())
                .WithMessage("Payment Term name cannot exceed 255 characters.");

            RuleFor(x => x.Stages)
                .NotEmpty()
                .WithErrorCode(ErrorCode.ERR_PAYMENT_TERM_STAGES_REQUIRED.ToString())
                .WithMessage("At least one stage is required for Payment Term.")
                .Must(stages => stages != null && stages.Count <= _settings.MaxStagesPerTerm)
                .WithErrorCode(ErrorCode.ERR_PAYMENT_TERM_STAGES_EXCEED_MAX.ToString())
                .WithMessage($"Payment Term cannot have more than {_settings.MaxStagesPerTerm} stages.")
                .Must(stages => stages != null && stages.Count >= 1)
                .WithErrorCode(ErrorCode.ERR_PAYMENT_TERM_STAGES_BELOW_MIN.ToString())
                .WithMessage("Payment Term must have at least one stage.")
                .Must(stages => stages != null && stages.All(s => !string.IsNullOrWhiteSpace(s.Milestone)))
                .WithErrorCode(ErrorCode.ERR_PAYMENT_TERM_STAGE_MILESTONE_REQUIRED.ToString())
                .WithMessage("Milestone description is required for each stage.")
                .Must(stages => stages != null && stages.All(s => s.Milestone == null || s.Milestone.Length <= _settings.MaxMilestoneLength))
                .WithErrorCode(ErrorCode.ERR_PAYMENT_TERM_STAGE_MILESTONE_TOO_LONG.ToString())
                .WithMessage($"Milestone description cannot exceed {_settings.MaxMilestoneLength} characters.")
                .Must(stages => stages != null && stages.All(s => s.Percentage > 0 && s.Percentage <= 100))
                .WithErrorCode(ErrorCode.ERR_PAYMENT_TERM_STAGE_PERCENTAGE_INVALID.ToString())
                .WithMessage("Stage percentage must be between 0.01 and 100.")
                .Must(stages => stages == null || stages.Count == 0 || Math.Abs(stages.Sum(s => s.Percentage) - 100) < 0.01m)
                .WithErrorCode(ErrorCode.ERR_PAYMENT_TERM_STAGES_TOTAL_NOT_100.ToString())
                .WithMessage("The total of all stage percentages must equal 100%.");
        }

    }
}
