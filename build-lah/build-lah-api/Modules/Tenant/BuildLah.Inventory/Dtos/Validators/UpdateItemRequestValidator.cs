using BuildLah.Commons.Enums;
using BuildLah.Inventory.Dtos;
using FluentValidation;
using System;

namespace BuildLah.Inventory.Dtos.Validators
{
    public class UpdateItemRequestValidator : AbstractValidator<UpdateItemRequest>
    {
        public UpdateItemRequestValidator() 
        {
            RuleFor(x => x.Id)
                .NotEqual(Guid.Empty)
                .WithMessage(ErrorCode.ERR_ITEM_ID_IS_REQUIRED.ToString());
            
            RuleFor(x => x.Name)
                .NotEmpty()
                .WithMessage(ErrorCode.ERR_NAME_REQ.ToString());
            
            RuleFor(x => x.Unit)
                .NotEmpty();
            RuleFor(x => x.PricePerUnit)
                .GreaterThanOrEqualTo(0)
                .WithMessage(ErrorCode.ERR_ITEM_PRICE_PER_UNIT_INVALID.ToString());
        }
    }
}
