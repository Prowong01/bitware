using BuildLah.BaseUser.Models;
using System;
using System.Collections.Generic;
using System.Text;

namespace BuildLah.BaseUser.Models
{
    public class AccountRegistrationRequest
    {
        public string Email { get; set; }
        public string Username { get; set; }
        public string Password { get; set; }
        public string FullName { get; set; }
        public string Nickname { get; set; }        
        public string Address { get; set; }
    }
}
