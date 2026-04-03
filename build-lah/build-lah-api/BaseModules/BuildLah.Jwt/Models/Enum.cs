using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Jwt.Models
{
    public enum SystemPolicy
    {
        [Display(Name = "UserPolicy")]
        UserPolicy,
        [Display(Name = "RefreshToken")]
        RefreshToken,
        [Display(Name = "EmailToken")]
        EmailToken,
        [Display(Name = "ResetPasswordToken")]
        ResetPasswordToken,
    }

    public enum AuthenticationSchemes
    {
        [Display(Name = "AzureAd")]
        AzureAd,
    }
}
