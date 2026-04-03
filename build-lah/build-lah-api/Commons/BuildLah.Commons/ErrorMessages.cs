using Microsoft.Extensions.Localization;
using Microsoft.Extensions.Logging;
using BuildLah.Commons.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;

namespace BuildLah.Commons
{
    public class ErrorMessages : IErrorMessages
    {
        private readonly IStringLocalizer<SharedResource> _stringLocalizer;
        private readonly ILogger<ErrorMessages> _logger;

        public ErrorMessages(
            IStringLocalizer<SharedResource> stringLocalizer,
            ILogger<ErrorMessages> logger
            )
        {
            _stringLocalizer = stringLocalizer;
            _logger = logger;
        }

        public Error Exception(string exceptionMsg, string apiPath = null)
        {
            // ExceptionMsg send email to developer
            _logger.LogError(exceptionMsg);
            // If exception case update to common message.
            return InitialErrorModel(ErrorCode.EXCEPTION.ToString(), ErrorType.InternalServerError);
        }
        public Error Exception(Exception exceptionMsg, string apiPath = null)
        {
            // ExceptionMsg send email to developer
            _logger.LogError(JsonSerializer.Serialize(exceptionMsg));
            // If exception case update to common message.
            return InitialErrorModel(ErrorCode.EXCEPTION.ToString(), ErrorType.InternalServerError);
        }
        public Error Unauthorized(string code)
        {
            return InitialErrorModel(code, ErrorType.Unauthorized);
        }
        public Error Forbidden(string code)
        {
            return InitialErrorModel(code, ErrorType.Forbidden);
        }
        public Error BadRequest(string code, params string[] args)
        {
            return InitialErrorModel(code, ErrorType.BadRequest, args);
        }       
        public Error BadRequest(List<MessagesWithParams> errorMsgs, string errorCodes)
        {
            return InitialErrorModel(errorMsgs, ErrorType.BadRequest, errorCodes);
        }
        public Error NotImplement(string code)
        {
            return InitialErrorModel(code, ErrorType.NotImplemented);
        }
        public Error TooManyRequest(string code)
        {
            return InitialErrorModel(code, ErrorType.TooManyRequests);
        }
        public Error BadRequestList(string code, Dictionary<string, string> messages)
        {
            return InitialErrorListModel(code, ErrorType.BadRequest, messages);
        }
        private Error InitialErrorListModel(string code, ErrorType errorType, Dictionary<string, string> messages)
        {
            return new Error
            {
                Name = "Error",
                Messages = messages.Select(x => new Messages { FieldName = x.Key, Message = _stringLocalizer[x.Value] }).ToList(),
                Code = code,
                StatusCode = (int)errorType,
                Status = (int)errorType
            };
        }
        /// <summary>
        /// Generate error message structure
        /// </summary>
        /// <param name="code"></param>
        /// <param name="errorType"></param>
        /// <param name="args">custom error message</param>
        /// <returns></returns>
        private Error InitialErrorModel(string code, ErrorType errorType, params string[] args)
        {
            List<Messages> lists = new List<Messages>();
            if (args != null && args.Length > 0)
            {
                lists.Add(new Messages { Message = string.Format(_stringLocalizer[code], args) });
            }
            else
            {
                lists.Add(new Messages { Message = _stringLocalizer[code] });
            }

            return new Error
            {
                Name = "Error",
                Messages = lists,
                Code = code,
                StatusCode = (int)errorType,
                Status = (int)errorType
            };
        }        
        private Error InitialErrorModel(List<MessagesWithParams> errorMsgs, ErrorType errorType, string code)
        {
            List<Messages> lists = new List<Messages>();

            foreach (var errorMsg in errorMsgs)
            {
                if (errorMsg.Params != null && errorMsg.Params.Length > 0)
                {
                    lists.Add(new Messages { Message = string.Format(_stringLocalizer[errorMsg.Message], errorMsg.Params), FieldName = errorMsg.FieldName });
                }
                else
                {
                    lists.Add(new Messages { Message = _stringLocalizer[errorMsg.Message], FieldName = errorMsg.FieldName });
                }
            }

            return new Error
            {
                Name = "Error",
                Messages = lists,
                Code = code,
                StatusCode = (int)errorType,
                Status = (int)errorType
            };
        }
        public Error FindError(string name)
        {
            var res = this.GetType().GetProperty(name)?.GetValue(this, null);
            if (res != null)
            {
                return (Error)res;
            }
            return null;
        }
    }
}
