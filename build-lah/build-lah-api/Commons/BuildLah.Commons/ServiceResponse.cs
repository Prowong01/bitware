using System.Collections.Generic;
using System.Net;

namespace BuildLah.Commons
{
    public class ServiceResponse<T>
    {
        public Result Result { get; private set; } = Result.Succeeded;
        public T Data { get; set; }
        public Error Error { get; private set; }

        public void AddError(Error error)
        {
            Result = Result.Failed;
            Error = error;
        }
    }

    public class Error
    {
        public int StatusCode { get; set; }
        public string Name { get; set; }
        public List<Messages> Messages { get; set; }
        //public string Message { get; set; }
        //public Dictionary<string, string> Messages { get; set; } = null;
        public string Code { get; set; }
        public int Status { get; set; }
    }

    public class MultipleErrorMessage
    {
        private List<MessagesWithParams> ErrorList { get; set; } = null;

        public MultipleErrorMessage(List<string> errorMsgs, List<string> fieldNames, params string[] param)
        {
            this.ErrorList = new List<MessagesWithParams>();
            for (int i = 0; i < errorMsgs.Count; i++)
            {
                this.ErrorList.Add(new MessagesWithParams
                {
                    Message = errorMsgs[i],
                    FieldName = fieldNames[i],
                    Params = param
                });
            }
        }
        public List<MessagesWithParams> GetMultipleErrorMessages()
        {
            return ErrorList;
        }
    }
    public class MessagesWithParams
    {
        public string Message { get; set; }
        public string FieldName { get; set; }
        public string[] Params { get; set; }
    }
    public class Messages
    {
        public string Message { get; set; }
        public string FieldName { get; set; }
    }
    public enum Result
    {
        Failed = 0,
        Succeeded = 1
    }

    /// <summary>
    /// BuildLah Base we scope down to return this few error type.
    /// If need new error type kindly ping SA for advice
    /// </summary>
    public enum ErrorType
    {
        BadRequest = HttpStatusCode.BadRequest,
        InternalServerError = HttpStatusCode.InternalServerError,
        Unauthorized = HttpStatusCode.Unauthorized,
        Forbidden = HttpStatusCode.Forbidden,
        NotImplemented = HttpStatusCode.NotImplemented,
        TooManyRequests = HttpStatusCode.TooManyRequests
    }
}
