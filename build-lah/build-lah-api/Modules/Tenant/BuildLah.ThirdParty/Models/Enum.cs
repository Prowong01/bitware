using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.ThirdParty.Models
{
    public enum ThirdPartyType
    {
        [Display(Name = "Vendor")]
        Vendor = 1,
        [Display(Name = "Supplier")]
        Supplier = 2
    }

    public enum Bank
    {
        [Display(Name = "Maybank")]
        Maybank = 1,
        [Display(Name = "CIMB Bank")]
        CIMB = 2,
        [Display(Name = "Public Bank")]
        PublicBank = 3,
        [Display(Name = "RHB Bank")]
        RHB = 4,
        [Display(Name = "Hong Leong Bank")]
        HongLeong = 5,
        [Display(Name = "AmBank")]
        AmBank = 6,
        [Display(Name = "Alliance Bank")]
        AllianceBank = 7,
        [Display(Name = "Affin Bank")]
        AffinBank = 8,
        [Display(Name = "Bank Islam")]
        BankIslam = 9,
        [Display(Name = "Bank Muamalat")]
        BankMuamalat = 10,
        [Display(Name = "Bank Rakyat")]
        BankRakyat = 11,
        [Display(Name = "HSBC Bank Malaysia")]
        HSBC = 12,
        [Display(Name = "Standard Chartered Bank Malaysia")]
        StandardChartered = 13,
        [Display(Name = "Citibank Malaysia")]
        Citibank = 14,
        [Display(Name = "OCBC Bank Malaysia")]
        OCBC = 15,
        [Display(Name = "United Overseas Bank (UOB) Malaysia")]
        UOB = 16,
        [Display(Name = "Bank Simpanan Nasional (BSN)")]
        BSN = 17,
        [Display(Name = "AEON Bank")]
        AEONBank = 18,
        [Display(Name = "GXBank")]
        GXBank = 19,
        [Display(Name = "Other")]
        Other = 99
    }
}
