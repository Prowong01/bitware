using BuildLah.Library.Core;

namespace BuildLah.ThirdParty.Dtos.GetVendorFeedbackList
{
    public class GetVendorFeedbackListRequest : PagedRequest
    {
        public Guid VendorSupplierId { get; set; }
    }
}
