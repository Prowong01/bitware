using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Library.Core
{
    public abstract class FilterBase<T>: ICloneable
    {
        public T OrderBy { get; set; }
        private int skip = 0;
        public int Skip
        {
            get
            {
                return skip;
            }
            set
            {
                if (value > 0)
                {
                    skip = value;
                }
            }
        }
        private int take = 15;
        public int Take
        {
            get
            {
                return take;
            }
            set
            {
                if (value > 0)
                {
                    take = value;
                }
            }
        }
        public bool IsOrderByDesc { get; set; }
        public abstract object Clone();
    }
}
