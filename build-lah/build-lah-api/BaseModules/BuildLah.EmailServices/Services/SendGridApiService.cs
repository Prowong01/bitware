using BuildLah.EmailServices.Models;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using SendGrid;
using SendGrid.Helpers.Mail;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.EmailServices.Services
{
    public class SendGridApiService : IEmailService
    {
        private const double TIMEOUT = 5;
        private readonly ISendGridClient _sendGridClient;
        private readonly ILogger<SendGridApiService> _logger;
        private readonly SmtpSettings _smtpSettings;
        public SendGridApiService(
            ISendGridClient sendGridClient,
            IOptionsMonitor<List<SmtpSettings>> smtpOption,
            ILogger<SendGridApiService> logger
            )
        {
            _sendGridClient = sendGridClient;
            _logger = logger;
            _smtpSettings = smtpOption.CurrentValue
                .Where(x => x.EmailProvider.ToString() == EmailProvider.SendGridAPI.ToString())
                .FirstOrDefault();
        }

        public async Task<EmailServiceResponseResult> SendBatchEmailAsync(List<string> recipientsEmail, string subject, string emailTemplate, Dictionary<string, object> values, bool isShowAllRecipient = false)
        {
            var result = new EmailServiceResponseResult();

            var res = EmailServiceChecker.CheckEmailOnly(recipientsEmail);
            if (!res.Item1)
            {
                result.AddError(res.Item2);
                return result;
            }
            try
            {
                await PrepareEmail(recipientsEmail, subject, emailTemplate, values, null, isShowAllRecipient);
            }
            catch (Exception)
            {
                result.AddError(ErrorCode.ERR_SYSTEM.ToString());
                return result;
            }
            return result;
        }

        public async Task<EmailServiceResponseResult> SendBatchEmailAsync(List<string> recipientsEmail, string subject, string emailTemplate, Dictionary<string, object> values, Dictionary<string, byte[]> attachments, bool isShowAllRecipient = false)
        {
            var result = new EmailServiceResponseResult();

            var res = EmailServiceChecker.CheckEmailAndAttachment(recipientsEmail, attachments);
            if (!res.Item1)
            {
                result.AddError(res.Item2);
                return result;
            }
            try
            {
                await PrepareEmail(recipientsEmail, subject, emailTemplate, values, attachments, isShowAllRecipient);
            }
            catch (Exception)
            {
                result.AddError(ErrorCode.ERR_SYSTEM.ToString());
                return result;
            }
            return result;
        }

        public async Task<EmailServiceResponseResult> SendBatchPersonalizationEmailAsync(List<string> recipientsEmail, string subject, string emailTemplate, List<Dictionary<string, object>> values)
        {
            var result = new EmailServiceResponseResult();
            // Temporary interface only support single subject. All recipient now get same subject
            List<string> subjects = new List<string>();
            for (int i = 0; i < recipientsEmail.Count; i++)
            {
                subjects.Add(subject);
            }
            var res = EmailServiceChecker.CheckEmailSubjectAndDictionaryTally(recipientsEmail, subjects, values);
            if (!res.Item1)
            {
                result.AddError(res.Item2);
                return result;
            }
            try
            {
                await PrepareEmail(recipientsEmail, subjects, emailTemplate, values);
            }
            catch (Exception)
            {
                result.AddError(ErrorCode.ERR_SYSTEM.ToString());
                return result;
            }
            return result;
        }

        public async Task<EmailServiceResponseResult> SendEmailAsync(string recipientEmail, string subject, string emailTemplate, Dictionary<string, object> values)
        {
            var result = new EmailServiceResponseResult();
            var res = EmailServiceChecker.CheckEmailOnly(recipientEmail);
            if (!res.Item1)
            {
                result.AddError(res.Item2);
                return result;
            }

            try
            {
                await PrepareEmail(recipientEmail, subject, emailTemplate, values, null);
            }
            catch (Exception)
            {
                result.AddError(ErrorCode.ERR_SYSTEM.ToString());
                return result;
            }
            return result;
        }

        public async Task<EmailServiceResponseResult> SendEmailAsync(string recipientEmail, string subject, string emailTemplate, Dictionary<string, object> values, Dictionary<string, byte[]> attachments)
        {
            var result = new EmailServiceResponseResult();
            var res = EmailServiceChecker.CheckEmailAndAttachment(recipientEmail, attachments);
            if (!res.Item1)
            {
                result.AddError(res.Item2);
                return result;
            }

            try
            {
                await PrepareEmail(recipientEmail, subject, emailTemplate, values, attachments);
            }
            catch (Exception)
            {
                result.AddError(ErrorCode.ERR_SYSTEM.ToString());
                return result;
            }
            return result;
        }

        public async Task<EmailServiceResponseResult> SendPersonalizationEmailAsync(string recipientEmail, string subject, string emailTemplate, Dictionary<string, object> values)
        {
            var result = new EmailServiceResponseResult();
            var res = EmailServiceChecker.CheckEmailAndDictionary(recipientEmail, values);
            if (!res.Item1)
            {
                result.AddError(res.Item2);
                return result;
            }
            try
            {
                await PrepareEmail(recipientEmail, subject, emailTemplate, values, null);
            }
            catch (Exception)
            {
                result.AddError(ErrorCode.ERR_SYSTEM.ToString());
                return result;
            }
            return result;
        }

        public async Task<EmailServiceResponseResult> SendPersonalizationEmailAsync(string recipientEmail, string subject, string emailTemplate, Dictionary<string, object> values, Dictionary<string, byte[]> attachments)
        {
            var result = new EmailServiceResponseResult();
            var res = EmailServiceChecker.CheckEmailDictionaryAndAttachment(recipientEmail, values, attachments);
            if (!res.Item1)
            {
                result.AddError(res.Item2);
                return result;
            }

            try
            {
                await PrepareEmail(recipientEmail, subject, emailTemplate, values, attachments);
            }
            catch (Exception)
            {
                result.AddError(ErrorCode.ERR_SYSTEM.ToString());
                return result;
            }
            return result;
        }

        private async Task PrepareEmail(string recipientEmail, string subject, string emailTemplate, Dictionary<string, object> values, Dictionary<string, byte[]> attachments)
        {
            if (_smtpSettings.EnableQueue)
            {
                await InsertToQueue();
            }
            else
            {
                var subjectPrefix = "";
                if (Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") != "Production")
                {
                    subjectPrefix = $"[{Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT")}] ";
                }
                subject = subjectPrefix + subject;

                // Can reuse same send email for single email with attachment
                await SendEmail(recipientEmail, subject, emailTemplate, values, attachments);
            }
        }

        private async Task PrepareEmail(List<string> recipientsEmail, string subject, string emailTemplate, Dictionary<string, object> values, Dictionary<string, byte[]> attachments, bool isShowAllRecipient = false)
        {
            if (_smtpSettings.EnableQueue)
            {
                await InsertToQueue();
            }
            else
            {
                var subjectPrefix = "";
                if (Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") != "Production")
                {
                    subjectPrefix = $"[{Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT")}] ";
                }
                subject = subjectPrefix + subject;

                await SendBatchEmail(recipientsEmail, subject, emailTemplate, values, attachments, isShowAllRecipient);
            }
        }

        private async Task PrepareEmail(List<string> recipientsEmail, List<string> subject, string emailTemplate, List<Dictionary<string, object>> values)
        {
            if (_smtpSettings.EnableQueue)
            {
                await InsertToQueue();
            }
            else
            {
                await SendPersonalBatchEmail(recipientsEmail, subject, emailTemplate, values);
            }
        }

        private async Task SendEmail(string recipientEmail, string subject, string emailTemplate, Dictionary<string, object> values, Dictionary<string, byte[]> attachments)
        {
            TransactionalMessage transactionalMessage = new TransactionalMessage(_smtpSettings.SenderName, _smtpSettings.SenderEmail);
            var msg = await transactionalMessage.PrepareSendGridSingleToSingleEmailBody(recipientEmail, subject, emailTemplate, values, attachments);
            await Send(msg);
        }

        private async Task SendBatchEmail(List<string> recipientsEmails, string subject, string emailTemplate, Dictionary<string, object> values, Dictionary<string, byte[]> attachments, bool isShowAllRecipient)
        {
            // Prepare list receipt separately
            TransactionalMessage transactionalMessage = new TransactionalMessage(_smtpSettings.SenderName, _smtpSettings.SenderEmail);
            var msg = await transactionalMessage.PrepareSendGridSingleToMultipleEmailBody(recipientsEmails, subject, emailTemplate, values, attachments, isShowAllRecipient);
            await Send(msg);
        }

        private async Task SendPersonalBatchEmail(List<string> recipientsEmails, List<string> subject, string emailTemplate, List<Dictionary<string, object>> values)
        {
            // Prepare list receipt separately
            TransactionalMessage transactionalMessage = new TransactionalMessage(_smtpSettings.SenderName, _smtpSettings.SenderEmail);
            var msg = await transactionalMessage.PrepareSendGridMultipleToMultipleEmailBody(recipientsEmails, subject, emailTemplate, values);
            await Send(msg);
        }

        private async Task Send(SendGridMessage msg)
        {
            if (_smtpSettings.FireAndForget)
            {
                // Fire and forget
                _ = _sendGridClient.SendEmailAsync(msg);
            }
            else
            {
                CancellationTokenSource cts = new CancellationTokenSource();
                cts.CancelAfter(TimeSpan.FromSeconds(TIMEOUT));
                var response = await _sendGridClient.SendEmailAsync(msg, cts.Token);
                if (!response.IsSuccessStatusCode)
                {
                    var respMsg = await response.Body.ReadAsStringAsync();
                    _logger.LogError($"Failed to send email via sendgridapi service, StatusCode:  {response.StatusCode} Message: {respMsg}");
                }
            }
        }

        private async Task InsertToQueue()
        {
            await Task.Run(() =>
            {
                throw new NotImplementedException();
            });
        }
    }
}
