using System.Collections.Generic;

namespace BuildLah.ThirdParty.Dtos.BulkDeleteCatalogues
{
    public class BulkDeleteCataloguesResponse
    {
        public int TotalCatalogues { get; set; }
        public int SuccessCount { get; set; }
        public int FailureCount { get; set; }
        public List<BulkDeleteCatalogueResult> Results { get; set; } = new List<BulkDeleteCatalogueResult>();

        public bool AllSuccessful => FailureCount == 0;
        public bool PartialSuccess => SuccessCount > 0 && FailureCount > 0;
        public bool AllFailed => SuccessCount == 0;
    }
}
