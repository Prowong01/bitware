using BuildLah.Library.Core;

namespace BuildLah.ThirdParty.Dtos.GetVendorSupplierList
{
    public class GetVendorSupplierListRequest : PagedRequest
    {
        public List<Guid> CategoryIds { get; set; } = new List<Guid>();
    }
}