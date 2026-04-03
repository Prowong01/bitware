using System;
using System.Collections.Generic;

namespace BuildLah.Commons
{
    public interface IErrorMessages
    {
        Error Exception(string exceptionMsg, string apiPath = null);
        Error Exception(Exception exceptionMsg, string apiPath = null);
        Error Unauthorized(string code);
        Error Forbidden(string code);
        Error BadRequest(string code, params string[] args);
        Error BadRequest(List<MessagesWithParams> errorMsgs, string errorCodes);
        Error TooManyRequest(string code);
        Error NotImplement(string code);
        Error BadRequestList(string code, Dictionary<string, string> messages);



    }
}