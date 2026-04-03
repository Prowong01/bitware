using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.EmailServices.Models
{
    public static class EmailServiceChecker
    {
        public static (bool, List<string>) CheckEmailAndDictionary(string recipientEmail, Dictionary<string, object> values)
        {
            List<string> errorLists = new List<string>();
            if (string.IsNullOrEmpty(recipientEmail))
            {
                errorLists.Add(ErrorCode.ERR_RECIPIENT_EMAIL_REQ.ToString());
            }
            if (values == null || values.Count <= 0)
            {
                errorLists.Add(ErrorCode.ERR_EMAIL_PERSONALISE_PARAMETER_REQ.ToString());
            }
            if (errorLists.Count > 0)
            {
                return (false, errorLists);
            }
            return (true, null);
        }

        public static (bool, List<string>) CheckEmailDictionaryAndAttachment(string recipientEmail, Dictionary<string, object> values, Dictionary<string, byte[]> attachments)
        {
            List<string> errorLists = new List<string>();
            if (string.IsNullOrEmpty(recipientEmail))
            {
                errorLists.Add(ErrorCode.ERR_RECIPIENT_EMAIL_REQ.ToString());
            }

            if (values == null || values.Count <= 0)
            {
                errorLists.Add(ErrorCode.ERR_EMAIL_PERSONALISE_PARAMETER_REQ.ToString());
            }

            if (attachments == null || attachments.Count <= 0)
            {
                errorLists.Add(ErrorCode.ERR_EMAIL_ATTACHMENT_REQ.ToString());
            }
            if (errorLists.Count > 0)
            {
                return (false, errorLists);
            }
            return (true, null);
        }

        public static (bool, List<string>) CheckEmailAndDictionaryTally(List<string> recipientsEmail, List<Dictionary<string, object>> values)
        {
            List<string> errorLists = new List<string>();
            if (recipientsEmail == null || recipientsEmail.Count <= 0)
            {
                errorLists.Add(ErrorCode.ERR_RECIPIENT_EMAIL_REQ.ToString());
            }

            if (values == null || values.Count <= 0)
            {
                errorLists.Add(ErrorCode.ERR_EMAIL_PERSONALISE_PARAMETER_REQ.ToString());
            }

            if (recipientsEmail.Count != values.Count)
            {
                errorLists.Add(ErrorCode.ERR_RECIPIENT_EMAIL_NOT_TALLY.ToString());
            }

            if (errorLists.Count > 0)
            {
                return (false, errorLists);
            }
            return (true, null);
        }

        public static (bool, List<string>) CheckEmailSubjectAndDictionaryTally(List<string> recipientsEmail, List<string> subjects, List<Dictionary<string, object>> values)
        {
            List<string> errorLists = new List<string>();
            if (recipientsEmail == null || recipientsEmail.Count <= 0)
            {
                errorLists.Add(ErrorCode.ERR_RECIPIENT_EMAIL_REQ.ToString());
            }

            if (subjects == null || subjects.Count <= 0)
            {
                errorLists.Add(ErrorCode.ERR_EMAIL_SUBJECT_REQ.ToString());
            }

            if (values == null || values.Count <= 0)
            {
                errorLists.Add(ErrorCode.ERR_EMAIL_PERSONALISE_PARAMETER_REQ.ToString());
            }

            if (recipientsEmail.Count != values.Count || recipientsEmail.Count != subjects.Count)
            {
                errorLists.Add(ErrorCode.ERR_RECIPIENT_EMAIL_NOT_TALLY.ToString());
            }

            if (errorLists.Count > 0)
            {
                return (false, errorLists);
            }
            return (true, null);
        }

        public static (bool, string) CheckEmailOnly(List<string> recipientsEmail)
        {
            if (recipientsEmail == null || recipientsEmail.Count <= 0)
            {
                return (false, ErrorCode.ERR_RECIPIENT_EMAIL_REQ.ToString());
            }
            return (true, null);
        }

        public static (bool, string) CheckEmailOnly(string recipientsEmail)
        {
            if (string.IsNullOrEmpty(recipientsEmail))
            {
                return (false, ErrorCode.ERR_RECIPIENT_EMAIL_REQ.ToString());
            }
            return (true, null);
        }

        public static (bool, List<string>) CheckEmailAndAttachment(string recipientsEmail, Dictionary<string, byte[]> attachments)
        {
            List<string> errorLists = new List<string>();
            if (string.IsNullOrEmpty(recipientsEmail))
            {
                errorLists.Add(ErrorCode.ERR_RECIPIENT_EMAIL_REQ.ToString());
            }
            if (attachments == null || attachments.Count <= 0)
            {
                errorLists.Add(ErrorCode.ERR_EMAIL_ATTACHMENT_REQ.ToString());
            }
            if (errorLists.Count > 0)
            {
                return (false, errorLists);
            }
            return (true, null);
        }

        public static (bool, List<string>) CheckEmailAndAttachment(List<string> recipientsEmail, Dictionary<string, byte[]> attachments)
        {
            List<string> errorLists = new List<string>();
            if (recipientsEmail == null || recipientsEmail.Count <= 0)
            {
                errorLists.Add(ErrorCode.ERR_RECIPIENT_EMAIL_REQ.ToString());
            }

            if (attachments == null || attachments.Count <= 0)
            {
                errorLists.Add(ErrorCode.ERR_EMAIL_ATTACHMENT_REQ.ToString());
            }
            if (errorLists.Count > 0)
            {
                return (false, errorLists);
            }
            return (true, null);
        }
    }
}
