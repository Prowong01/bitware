using System;

namespace BuildLah.Tenant.Dtos
{
    public class SearchUsersRequest
    {
        public string? SearchTerm { get; set; }
        public int MaxResults { get; set; } = 10;
    }
}
