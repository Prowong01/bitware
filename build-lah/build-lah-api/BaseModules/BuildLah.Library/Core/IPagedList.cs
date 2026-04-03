using System;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Library.Core
{
    public interface IPagedList<T>
    {
        int Skip { get; set; }
        int Take { get; set; }
        int TotalCount { get; set; }
        int PageIndex { get; set; }
        int PerPage { get; set; }
        int TotalPages { get; set; }
        List<T> Data { get; set; }
    }
}
