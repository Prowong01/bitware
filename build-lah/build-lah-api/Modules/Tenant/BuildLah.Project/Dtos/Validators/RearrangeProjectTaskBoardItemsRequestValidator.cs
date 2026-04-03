using FluentValidation;
using BuildLah.Project.Models;
using BuildLah.Commons.Enums;
using System.Linq;

namespace BuildLah.Project.Validators
{
    public class RearrangeProjectTaskBoardItemsRequestValidator : AbstractValidator<RearrangeProjectTaskBoardItemsRequest>
    {
        public RearrangeProjectTaskBoardItemsRequestValidator()
        {
            RuleFor(x => x.TaskBoardId)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

            RuleFor(x => x.Items)
                .NotNull()
                .WithMessage(ErrorCode.ERR_INVALID_FIELD.ToString())
                .Must(items => items != null && items.Count > 0)
                .WithMessage(ErrorCode.ERR_INVALID_FIELD.ToString());

            RuleForEach(x => x.Items)
                .ChildRules(item =>
                {
                    item.RuleFor(x => x.TaskBoardItemId)
                        .NotEmpty()
                        .WithMessage(ErrorCode.ERR_ID_REQ.ToString());

                    item.RuleFor(x => x.DisplayOrder)
                        .GreaterThanOrEqualTo(0)
                        .WithMessage(ErrorCode.ERR_INVALID_FIELD.ToString());
                });

            // Ensure no duplicate task board item IDs
            RuleFor(x => x.Items)
                .Must(items => items != null && items.Select(i => i.TaskBoardItemId).Distinct().Count() == items.Count)
                .WithMessage(ErrorCode.ERR_INVALID_FIELD.ToString())
                .When(x => x.Items != null);

            // Ensure no duplicate display orders
            RuleFor(x => x.Items)
                .Must(items => items != null && items.Select(i => i.DisplayOrder).Distinct().Count() == items.Count)
                .WithMessage(ErrorCode.ERR_INVALID_FIELD.ToString())
                .When(x => x.Items != null);
        }
    }
}

