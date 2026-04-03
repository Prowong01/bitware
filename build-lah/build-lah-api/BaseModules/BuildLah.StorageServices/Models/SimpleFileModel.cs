using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.StorageServices.Models
{
    public class SimpleFileModel
    {
        public string Filename { get; set; }
        public Uri CloudBlobUri { get; set; }
    }
}
