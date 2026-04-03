using System;

namespace BuildLah.ThirdParty.Dtos.BulkDeleteCatalogues
{
    public class BulkDeleteCatalogueResult
    {
        public Guid CatalogueId { get; set; }
        public bool Success { get; set; }
        public string? ErrorMessage { get; set; }
    }
}
