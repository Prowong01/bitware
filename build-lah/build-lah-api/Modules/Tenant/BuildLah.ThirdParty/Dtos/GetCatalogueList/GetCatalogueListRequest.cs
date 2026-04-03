using BuildLah.Library.Core;

namespace BuildLah.ThirdParty.Dtos.GetCatalogueList
{
    public class GetCatalogueListRequest : PagedRequest
    {
        public Guid VendorSupplierId { get; set; }
    }
}
