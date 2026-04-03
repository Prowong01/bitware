using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.EmailServices.Models
{
    public class EmailServiceResponseResult
    {
        public EmailServiceResponseResult()
        {
            this.Errors = new List<string>();
        }

        /// <summary>
        /// Gets a value indicating whether request has been completed successfully
        /// </summary>
        public bool Success
        {
            get { return !this.Errors.Any(); }
        }

        /// <summary>
        /// Add error
        /// </summary>
        /// <param name="error">Error</param>
        public void AddError(string error)
        {
            this.Errors.Add(error);
        }

        public void AddError(List<string> errors)
        {
            this.Errors.AddRange(errors);
        }

        /// <summary>
        /// Errors
        /// </summary>
        public List<string> Errors { get; set; }
    }
}
