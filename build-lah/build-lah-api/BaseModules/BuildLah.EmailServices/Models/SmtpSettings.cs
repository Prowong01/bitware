using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.EmailServices.Models
{
    public class SmtpSettings
    {
        public EmailProvider EmailProvider { get; set; }
        public string Server { get; set; }
        public string Security { get; set; }
        public int Port { get; set; }
        public string SenderName { get; set; }
        public string SenderEmail { get; set; }
        public string Username { get; set; }
        public string Password { get; set; }
        public bool FireAndForget { get; set; }
        public bool EnableQueue { get; set; }
        public bool UseTemplate { get; set; }
    }
}
