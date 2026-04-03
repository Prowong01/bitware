using BuildLah.Api.Models;
using BuildLah.Commons;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Threading.Tasks;
using BuildLah.Library.Extensions;

namespace BuildLah.Api.Controllers
{
    public class BaseApiController : ControllerBase
    {
        protected IActionResult Error(HttpStatusCode statusCode = HttpStatusCode.BadRequest, string propertyKey = "", string errorMessage = "", string code = "")
        {
            var errors = new Dictionary<string, List<string>>();

            if (!errorMessage.IsBlank() && !propertyKey.IsBlank())
            {
                var errorsList = new List<string>() { errorMessage };
                errors.Add(propertyKey, errorsList);
            }

            foreach (var item in ModelState)
            {
                var errorMessages = item.Value.Errors.Select(x => x.ErrorMessage);
                var validErrorMessages = new List<string>();
                if (errorMessages != null)
                {
                    validErrorMessages.AddRange(errorMessages.Where(message => !string.IsNullOrEmpty(message)));
                }

                if (validErrorMessages.Any())
                {
                    if (errors.ContainsKey(item.Key))
                    {
                        errors[item.Key].AddRange(validErrorMessages);
                    }
                    else
                    {
                        errors.Add(item.Key, validErrorMessages.ToList());
                    }
                }
            }

            var errorsRootObject = new ErrorModel()
            {
                Code = code,
                Errors = errors
            };

            if ((int)statusCode < 500 && errorsRootObject.Errors != null && errorsRootObject.Errors.Any())
            {
                var firstErrorCategory = errorsRootObject.Errors.FirstOrDefault();
                var errorDetails = firstErrorCategory.Value;
                if (!errorDetails.IsBlank())
                    errorsRootObject.Message = errorDetails.First();
            }

            return new JsonResult(errorsRootObject)
            {
                StatusCode = (int)statusCode
            };
        }

        protected IActionResult Error(Error error)
        {
            return ReturnErrorResult(error);
        }        

        private IActionResult ReturnErrorResult(Error error)
        {
            return StatusCode(error.StatusCode, new { Error = error });
        }

        protected IActionResult Result<T>(ServiceResponse<T> result)
        {
            if (result.Result == Commons.Result.Succeeded)
            {
                if (result.Data == null)
                {
                    return StatusCode((int)HttpStatusCode.OK);
                }
                Type type = result.Data.GetType();
                // Auto add root Result for value type and string. Others must handle in dto response class.
                if (type.IsClass && !(type.FullName is String))
                {
                    return StatusCode((int)HttpStatusCode.OK, result.Data);
                }
                else
                {
                    return StatusCode((int)HttpStatusCode.OK, new { Result = result.Data });
                }
            }
            else
            {
                return StatusCode(result.Error.StatusCode, new { Error = result.Error });
            }
        }
    }
}
