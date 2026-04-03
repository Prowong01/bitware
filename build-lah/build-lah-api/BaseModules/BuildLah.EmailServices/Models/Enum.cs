using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.EmailServices.Models
{
    public enum EmailProvider
    {
        SendGridSMTP,
        MandrillSMTP,
        MandrillAPI,
        SendGridAPI
    }

    internal enum ErrorCode
    {
        ERR_EMAIL_ATTACHMENT_REQ,
        ERR_EMAIL_PERSONALISE_PARAMETER_REQ,
        ERR_EMAIL_SUBJECT_REQ,
        ERR_RECIPIENT_EMAIL_NOT_TALLY,
        ERR_RECIPIENT_EMAIL_REQ,
        ERR_SYSTEM
    }
}
