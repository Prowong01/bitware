using BuildLah.Attachment.Dtos;

namespace BuildLah.ThirdParty.Dtos.CreateCatalogue
{
    public class CreateCatalogueResponse
    {
        public Guid Id { get; set; }
        public Guid VendorSupplierId { get; set; }
        public string Name { get; set; }
        public AttachmentResponse Attachment { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
