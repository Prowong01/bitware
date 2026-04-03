using System;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace BuildLah.Api.Models
{
    public class ErrorModel
    {
        private const string DEFAULT_ERROR_MESSAGE = "System is busy. Please try again later.";
        private const string DEFAULT_ERROR_CODE = "0";

        [JsonProperty("code")]
        public string Code { get; set; }

        [JsonProperty("message")]
        public string Message { get; set; }

        [JsonProperty("traceId")]
        public Guid TraceId => Guid.NewGuid();

        [JsonProperty("errors")]
        public Dictionary<string, List<string>> Errors { get; set; }

        public ErrorModel()
        {
            Code = DEFAULT_ERROR_CODE;
            Message = DEFAULT_ERROR_MESSAGE;
            Errors = new Dictionary<string, List<string>>();
        }

        public ErrorModel(string message)
        {
            Code = DEFAULT_ERROR_CODE;
            Message = message;
            Errors = new Dictionary<string, List<string>>();
        }

        public ErrorModel(string code, string message)
        {
            Code = code;
            Message = message;
            Errors = new Dictionary<string, List<string>>();
        }

        public ErrorModel(ModelStateDictionary modelState)
        {
            Errors = new Dictionary<string, List<string>>();
            foreach (var key in modelState.Keys)
                Errors.Add(key, modelState[key].Errors.Select(o => o.ErrorMessage).ToList());

            Code = DEFAULT_ERROR_CODE;
            Message = Errors.FirstOrDefault().Value?.FirstOrDefault() ?? "";
        }

        public override string ToString()
        {
            return JsonConvert.SerializeObject(this);
        }
    }
}
