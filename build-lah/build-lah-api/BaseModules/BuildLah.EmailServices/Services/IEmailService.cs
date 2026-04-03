using BuildLah.EmailServices.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.EmailServices.Services
{
    public interface IEmailService
    {
        #region Send Single Recipient Email
        /// <summary>
        /// Send single standard template email
        /// </summary>
        /// <param name="recipientEmail">Recipient Email</param>
        /// <param name="subject">Email subject</param>
        /// <param name="emailTemplate">Email Template Name</param>
        /// <param name="values">Optional: Parameter to set in the email template</param>
        /// <returns></returns>
        Task<EmailServiceResponseResult> SendEmailAsync(string recipientEmail, string subject, string emailTemplate, Dictionary<string, object> values);
        /// <summary>
        /// Send single standard template email with attachment
        /// </summary>
        /// <param name="recipientEmail">Recipient Email</param>
        /// <param name="subject">Email subject</param>
        /// <param name="emailTemplate">Email Template Name</param>
        /// <param name="values">Optional: Parameter to set in the email template</param>
        /// <param name="attachments">Attachment include in email</param>
        /// <returns></returns>
        Task<EmailServiceResponseResult> SendEmailAsync(string recipientEmail, string subject, string emailTemplate, Dictionary<string, object> values, Dictionary<string, byte[]> attachments);
        /// <summary>
        /// Send single personalise email to recipient. E.g Include Name, Point MemberInformation
        /// </summary>
        /// <param name="recipientEmail">Recipient Email</param>
        /// <param name="subject">Email subject</param>
        /// <param name="emailTemplate">Email Template Name</param>
        /// <param name="values">Value to customise the email template with user specific info</param>
        /// <returns></returns>
        Task<EmailServiceResponseResult> SendPersonalizationEmailAsync(string recipientEmail, string subject, string emailTemplate, Dictionary<string, object> values);
        /// <summary>
        /// Send single personalise email to recipient with attachment. E.g Include Recipient Name, Point MemberInformation.
        /// </summary>
        /// <param name="recipientEmail">Recipient Email</param>
        /// <param name="subject">Email subject</param>
        /// <param name="emailTemplate">Email Template Name</param>
        /// <param name="values">Value to customise the email template with user specific info</param>
        /// <param name="attachments">Attachment include in email</param>
        /// <returns></returns>
        Task<EmailServiceResponseResult> SendPersonalizationEmailAsync(string recipientEmail, string subject, string emailTemplate, Dictionary<string, object> values, Dictionary<string, byte[]> attachments);
        #endregion

        #region Send Multiple/Batch Email
        /// <summary>
        /// Send email to multiple recipients
        /// </summary>
        /// <param name="recipientsEmail">List of receipient</param>
        /// <param name="subject">Using same email subject for all recipient</param>
        /// <param name="emailTemplate">Using same email template for all receipient</param>
        /// <param name="values">Using same set parameter to populate value in template</param>
        /// <param name="isShowAllRecipient">Set to true if you want the recipients to see each others email addresses in the loop</param>
        /// <returns></returns>
        Task<EmailServiceResponseResult> SendBatchEmailAsync(List<string> recipientsEmail, string subject, string emailTemplate, Dictionary<string, object> values, bool isShowAllRecipient = false);
        /// <summary>
        /// Send email to multiple recipients with attachments
        /// </summary>
        /// <param name="recipientsEmail">List of receipient</param>
        /// <param name="subject">Using same email subject for all recipient</param>
        /// <param name="emailTemplate">Using same email template for all receipient</param>
        /// <param name="values">Using same set parameter to populate value in template</param>
        /// <param name="attachments">Include same attachment for all recipient</param>
        /// <param name="isShowAllRecipient"></param>
        /// <returns></returns>
        Task<EmailServiceResponseResult> SendBatchEmailAsync(List<string> recipientsEmail, string subject, string emailTemplate, Dictionary<string, object> values, Dictionary<string, byte[]> attachments, bool isShowAllRecipient = false);
        /// <summary>
        /// Send email to multiple recipients with personalise email per recipient
        /// </summary>
        /// <param name="recipientsEmail">List of receipient</param>
        /// <param name="subject">Using same email subject for all recipient</param>
        /// <param name="emailTemplate">Using same email template for all receipient</param>
        /// <param name="values">Using different set personal parameter to populate value in template</param>
        /// <returns></returns>
        Task<EmailServiceResponseResult> SendBatchPersonalizationEmailAsync(List<string> recipientsEmail, string subject, string emailTemplate, List<Dictionary<string, object>> values);
        #endregion
    }
}
