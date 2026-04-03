using Microsoft.AspNetCore.Http;

namespace BuildLah.ThirdParty.Dtos.CreateCatalogue
{
    public class CreateCatalogueRequest
    {
        public Guid VendorSupplierId { get; set; }
        public string Name { get; set; }
        public IFormFile File { get; set; }
    }
}
