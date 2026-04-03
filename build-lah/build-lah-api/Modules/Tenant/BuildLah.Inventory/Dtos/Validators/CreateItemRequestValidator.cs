using BuildLah.Commons.Enums;
using FluentValidation;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Inventory.Dtos.Validators
{
    public class CreateItemRequestValidator : AbstractValidator<CreateItemRequest>
    {
        public CreateItemRequestValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty();
            RuleFor(x => x.Unit)
                .NotEmpty();
            RuleFor(x => x.PricePerUnit)
                .NotEmpty()
                .GreaterThanOrEqualTo(0)
                .WithMessage(ErrorCode.ERR_ITEM_PRICE_PER_UNIT_INVALID.ToString());
        }
    }
}
