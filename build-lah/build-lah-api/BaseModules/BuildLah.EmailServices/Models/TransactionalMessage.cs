using BuildLah.TemplateRendering.Models;
using MimeKit;
using SendGrid.Helpers.Mail;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Mail;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.EmailServices.Models
{
    internal class TransactionalMessage
    {
        private readonly string _senderName;
        private readonly string _senderEmail;
        private const string UNKNOWNTYPE = "application/octet-stream";
        private const string DISPOSITIONTYPE = "attachment"; //inline or attachment
        private const string STARTHANDLEBAR = "{{";
        private const string ENDHANDLEBAR = "}}";

        public TransactionalMessage(string senderName, string senderEmail)
        {
            _senderName = senderName;
            _senderEmail = senderEmail;
        }
        internal async Task<MimeMessage> PrepareSingleToSingleEmailBody(string recipientEmail, string subject, string emailTemplate, Dictionary<string, object> values, Dictionary<string, byte[]> attachments)
        {
            // create email message
            var email = new MimeMessage();
            email.To.Add(MailboxAddress.Parse(recipientEmail));

            // Show name beside the email address
            email.From.Add(new MailboxAddress(_senderName, _senderEmail));
            email.Subject = subject;

            var bodyBuilder = new BodyBuilder
            {
                HtmlBody = await ReadHtmlTemplate(emailTemplate, values),
                TextBody = await ReadPlainTextTemplate(emailTemplate, values)
            };

            if (attachments != null && attachments.Count > 0)
            {
                // Loop the attachment. key is filename,item is file. Filename need to include content type. E.g myfile.pdf.
                foreach (KeyValuePair<string, byte[]> attachment in attachments)
                {
                    if (attachment.Value == null || attachment.Value.Length <= 0)
                    {
                        continue;
                    }
                    bodyBuilder.Attachments.Add(attachment.Key, attachment.Value);
                }
            }

            email.Body = bodyBuilder.ToMessageBody();
            return email;
        }
        internal async Task<MimeMessage> PrepareSingleToMultipleEmailBody(IList<string> recipientsEmails, string subject, string emailTemplate, Dictionary<string, object> values, Dictionary<string, byte[]> attachments, bool isShowAllRecipient)
        {
            // create email message
            var email = new MimeMessage();
            IList<MailboxAddress> recipientsList = new List<MailboxAddress>();
            foreach (string address in recipientsEmails)
            {
                recipientsList.Add(MailboxAddress.Parse(address));
            }
            if (isShowAllRecipient)
            {
                // Send multiple to user and acknowledge everyone in loop
                email.To.AddRange(recipientsList);
            }
            else
            {
                // Send single to multiple recipients for faster performance rather looping and recipients cannot see each other
                // Since sending same email template without personalisation. Using bcc is more secure and effective
                email.Bcc.AddRange(recipientsList);
            }

            // Show name beside the email address
            email.From.Add(new MailboxAddress(_senderName, _senderEmail));
            email.Subject = subject;

            var bodyBuilder = new BodyBuilder
            {
                HtmlBody = await ReadHtmlTemplate(emailTemplate, values),
                TextBody = await ReadPlainTextTemplate(emailTemplate, values)
            };

            if (attachments != null && attachments.Count > 0)
            {
                // Loop the attachment. key is filename,item is file. Filename need to include content type. E.g myfile.pdf.
                foreach (KeyValuePair<string, byte[]> attachment in attachments)
                {
                    if (attachment.Value == null || attachment.Value.Length <= 0)
                    {
                        continue;
                    }
                    bodyBuilder.Attachments.Add(attachment.Key, attachment.Value);
                }
            }

            email.Body = bodyBuilder.ToMessageBody();
            return email;
        }
        
        internal async Task<SendGridMessage> PrepareSendGridSingleToSingleEmailBody(string recipientEmail, string subject, string emailTemplate, Dictionary<string, object> values, Dictionary<string, byte[]> attachments)
        {
            // Prepare content
            var htmlBody = await ReadHtmlTemplate(emailTemplate, values);
            var plainTextBody = await ReadPlainTextTemplate(emailTemplate, values);

            // Prepare From and Recipients
            var from = new EmailAddress(_senderEmail, _senderName);
            var to = new EmailAddress(recipientEmail);

            var message = MailHelper.CreateSingleEmail(from, to, subject, plainTextBody, htmlBody);
            if (attachments != null && attachments.Count > 0)
            {
                List<SendGrid.Helpers.Mail.Attachment> multipleAttachment = new List<SendGrid.Helpers.Mail.Attachment>();
                foreach (KeyValuePair<string, byte[]> attachment in attachments)
                {
                    if (attachment.Value == null || attachment.Value.Length <= 0)
                    {
                        continue;
                    }

                    multipleAttachment.Add(new SendGrid.Helpers.Mail.Attachment
                    {
                        Filename = attachment.Key,
                        Content = Convert.ToBase64String(attachment.Value),
                        Type = UNKNOWNTYPE,
                        Disposition = DISPOSITIONTYPE,
                    });

                }
                message.AddAttachments(multipleAttachment);
            }
            return message;
        }
        /// <summary>
        /// Send to multiple recipients, Only email body can be customise per recipients 
        /// </summary>
        /// <param name="recipientsEmails"></param>
        /// <param name="subject"></param>
        /// <param name="emailTemplate"></param>
        /// <param name="values"></param>
        /// <param name="attachments"></param>
        /// <param name="isShowAllRecipient"></param>
        /// <returns></returns>
        internal async Task<SendGridMessage> PrepareSendGridSingleToMultipleEmailBody(List<string> recipientsEmails, string subject, string emailTemplate, Dictionary<string, object> values, Dictionary<string, byte[]> attachments, bool isShowAllRecipient)
        {
            // Prepare content
            var htmlBody = await ReadHtmlTemplate(emailTemplate, values);
            var plainTextBody = await ReadPlainTextTemplate(emailTemplate, values);

            // Prepare From and Recipients
            var from = new EmailAddress(_senderEmail, _senderName);
            var tos = new List<EmailAddress>();
            foreach (string address in recipientsEmails)
            {
                tos.Add(new EmailAddress(address));
            }

            // Create SendGrid Message
            var message = MailHelper.CreateSingleEmailToMultipleRecipients(from, tos, subject, plainTextBody, htmlBody, isShowAllRecipient);

            // Prepare Attachment
            if (attachments != null && attachments.Count > 0)
            {
                List<SendGrid.Helpers.Mail.Attachment> multipleAttachment = new List<SendGrid.Helpers.Mail.Attachment>();
                foreach (KeyValuePair<string, byte[]> attachment in attachments)
                {
                    if (attachment.Value == null || attachment.Value.Length <= 0)
                    {
                        continue;
                    }

                    multipleAttachment.Add(new SendGrid.Helpers.Mail.Attachment
                    {
                        Filename = attachment.Key,
                        Content = Convert.ToBase64String(attachment.Value),
                        Type = UNKNOWNTYPE,
                        Disposition = DISPOSITIONTYPE,
                    });

                }
                message.AddAttachments(multipleAttachment);
            }
            return message;
        }

        /// <summary>
        /// Send to multiple recipient. Email body, subject all can customise differently per recipient
        /// </summary>
        /// <param name="recipientsEmails"></param>
        /// <param name="subjects"></param>
        /// <param name="emailTemplate"></param>
        /// <param name="values"></param>
        /// <returns></returns>
        internal async Task<SendGridMessage> PrepareSendGridMultipleToMultipleEmailBody(List<string> recipientsEmails, List<string> subjects, string emailTemplate, List<Dictionary<string, object>> values)
        {
            // Prepare content. Do not need to replace value. Sendgrid helper will do using substitutions variable
            var htmlBody = await ReadHtmlTemplate(emailTemplate);
            var plainTextBody = await ReadPlainTextTemplate(emailTemplate);

            // Prepare From and Recipients
            var from = new EmailAddress(_senderEmail, _senderName);
            var tos = new List<EmailAddress>();
            foreach (string address in recipientsEmails)
            {
                tos.Add(new EmailAddress(address));
            }

            // Convert to format needed by sendgrid helper
            var substitutions = ConvertDictionaryData(STARTHANDLEBAR, ENDHANDLEBAR, values);
            // Create SendGrid Message
            var message = MailHelper.CreateMultipleEmailsToMultipleRecipients(from, tos, subjects, plainTextBody, htmlBody, substitutions);
            return message;
        }

        /// <summary>
        /// Read template and replace parameter
        /// </summary>
        /// <param name="templateName"></param>
        /// <param name="values"></param>
        /// <returns></returns>
        private async Task<string> ReadHtmlTemplate(string templateName, Dictionary<string, object> values)
        {
            string resourceHtmlLocation = string.Format("BuildLah.EmailServices.Templates.{0}.liquid.html", templateName);
            RenderModel render = new RenderModel();
            // Get namespace from assembly or hardcode using "BuildLah.EmailServices"
            return await render.FromTemplate(Assembly.GetExecutingAssembly().FullName, resourceHtmlLocation, values);
        }

        /// <summary>
        /// Only read template
        /// </summary>
        /// <param name="templateName"></param>
        /// <returns></returns>
        private async Task<string> ReadHtmlTemplate(string templateName)
        {
            string resourceHtmlLocation = string.Format("BuildLah.EmailServices.Templates.{0}.liquid.html", templateName);
            RenderModel render = new RenderModel();
            // Get namespace from assembly or hardcode using "BuildLah.EmailServices"
            return await render.ReadTemplate(Assembly.GetExecutingAssembly().FullName, resourceHtmlLocation);
        }

        private async Task<string> ReadPlainTextTemplate(string templateName, Dictionary<string, object> values)
        {
            string resourcePlainTextLocation = string.Format("BuildLah.EmailServices.Templates.{0}.txt", templateName);
            RenderModel render = new RenderModel();
            return await render.FromTemplate(Assembly.GetExecutingAssembly().FullName, resourcePlainTextLocation, values);
        }

        private async Task<string> ReadPlainTextTemplate(string templateName)
        {
            string resourcePlainTextLocation = string.Format("BuildLah.EmailServices.Templates.{0}.txt", templateName);
            RenderModel render = new RenderModel();
            return await render.ReadTemplate(Assembly.GetExecutingAssembly().FullName, resourcePlainTextLocation);
        }

        private List<Dictionary<string, string>> ConvertDictionaryData(string startTagStyle, string endTagStyle, List<Dictionary<string, object>> values)
        {
            List<Dictionary<string, string>> sendGridDictFormatList = new List<Dictionary<string, string>>();
            foreach (var value in values)
            {
                Dictionary<string, string> sendGridDictFormat = new Dictionary<string, string>();
                foreach (KeyValuePair<string, object> item in value)
                {
                    // Append tag from Name to {{ Name }} and convert to string
                    var newKey = string.Format("{0} {1} {2}", startTagStyle, item.Key, endTagStyle);
                    sendGridDictFormat.Add(newKey, item.Value.ToString());
                }
                sendGridDictFormatList.Add(sendGridDictFormat);
            }
            return sendGridDictFormatList;
        }

        //private async Task<string> ReadFromTemplate(string templateLocation, Dictionary<string, object> values)
        //{
        //    // Read resource from embedded email template
        //    string resource = null;
        //    var assembly = Assembly.GetExecutingAssembly();
        //    using (Stream stream = assembly.GetManifestResourceStream(templateLocation))
        //    {
        //        using StreamReader reader = new StreamReader(stream, Encoding.UTF8);
        //        resource = await reader.ReadToEndAsync();
        //    }

        //    // Make sure dictionary contain parameter for render. Else just use template
        //    if (values == null || values.Count <= 0)
        //    {
        //        return resource;
        //    }

        //    // Render all the parameter into resource
        //    var template = Template.Parse(resource);
        //    return template.Render(Hash.FromDictionary(values));
        //}
    }
}
