namespace BuildLah.Library.Core
{
    public class PagedRequest
    {
        public string? Keywords { get; set; }
        public string LikeKeywords => $"%{Keywords}%";
        public bool HasKeywords() => !string.IsNullOrWhiteSpace(Keywords);
		private string _orderBy = "CreatedAt";
		public string OrderBy
		{
			get
			{
				return _orderBy;
			}
			set
			{
				_orderBy = string.IsNullOrWhiteSpace(value) ? "CreatedAt" : value;
			}
		}
        public bool IsOrderByDesc { get; set; }

        private int _skip = 0;
        public int Skip
        {
            get
            {
                return _skip;
            }
            set
            {
                if (value >= 0)
                {
                    _skip = value;
                }
            }
        }

        private int _take = 15;
        public int Take
        {
            get
            {
                return _take;
            }
            set
            {
                if (value > 0)
                {
                    _take = value;
                }
            }
        }

        private int _currentPage = 1;
        public int CurrentPage
        {
            get
            {
                return _currentPage;
            }
            set
            {
                if (value > 0)
                {
                    _currentPage = value;
                    _skip = GetSkipCount();
                }
            }
        }

        private int GetSkipCount()
        {
            var result = (CurrentPage - 1) * Take;
            // Make sure no negative value
            return result >= 0 ? result : 0;
        }
    }
}
