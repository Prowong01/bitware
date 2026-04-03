using Microsoft.AspNetCore.Http;

namespace BuildLah.ThirdParty.Dtos.UpdateCatalogue
{
    public class UpdateCatalogueRequest
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public IFormFile? File { get; set; }
    }
}
