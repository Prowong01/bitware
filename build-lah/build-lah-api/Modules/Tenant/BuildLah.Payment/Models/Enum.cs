using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Payment.Models
{
    public enum PaymentMethod
    {
        [Display(Name = "Bank Transfer")]
        BankTransfer = 1,
    }
}
