using System;
using System.Collections.Generic;

namespace BuildLah.ThirdParty.Dtos.BulkDeleteCatalogues
{
    public class BulkDeleteCataloguesRequest
    {
        public List<Guid> CatalogueIds { get; set; } = new List<Guid>();
    }
}
