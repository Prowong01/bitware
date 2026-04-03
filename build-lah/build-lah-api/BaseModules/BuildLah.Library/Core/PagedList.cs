using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Library.Core
{
    public class PagedList<T>: IPagedList<T>
    {
        public int Skip { get; set; }
        public int Take { get; set; }
        public int TotalCount { get; set; }
        public int PageIndex { get; set; }
        public int PerPage { get; set; }
        public int TotalPages { get; set; }
        public List<T> Data { get; set; }

        public PagedList(IQueryable<T> source, BasePageRequest basePageRequest)
            : this(source, basePageRequest.Skip, basePageRequest.Take, basePageRequest.Paging)
        {

        }

        public PagedList(IQueryable<T> source, int skip, int take, bool paging = false)
        {
            if (paging)
            {
                int total = source.Count();
                TotalCount = total;
                TotalPages = total / take;

                if (total % take > 0)
                {
                    TotalPages++;
                }
            }

            PerPage = take;
            PageIndex = skip == 0
                ? 1
                : (skip / take) + 1;
            Skip = skip;
            Take = take;

            Data = source.Skip(skip).Take(take).ToList();
        }

        public PagedList(List<T> source, int totalCount, int skip, int take)
        {
            TotalCount = totalCount;
            TotalPages = totalCount / take;

            if (totalCount % take > 0)
            {
                TotalPages++;
            }

            PerPage = take;
            PageIndex = skip == 0
                ? 1 
                : (skip / take) + 1;
            Skip = skip;
            Take = take;

            Data = source;
        }

        public static bool IsRequiredCount(int currentCount, int skip, int take)
        {
            return skip > 0 || currentCount >= take;
        }
    }
}
