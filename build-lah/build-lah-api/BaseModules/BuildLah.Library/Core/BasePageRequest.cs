using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Library.Core
{
    public class BasePageRequest
    {
        public int Skip { get; set; }
        public int Take { get; set; }
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public bool Paging { get; set; }
        public BasePageRequest()
        {
            Skip = 0;
            Take = 15;
            Paging = false;
        }
    }
}
