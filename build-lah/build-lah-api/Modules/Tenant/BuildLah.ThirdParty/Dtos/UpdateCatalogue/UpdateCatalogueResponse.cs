using BuildLah.Attachment.Dtos;

namespace BuildLah.ThirdParty.Dtos.UpdateCatalogue
{
    public class UpdateCatalogueResponse
    {
        public Guid Id { get; set; }
        public Guid VendorSupplierId { get; set; }
        public string Name { get; set; }
        public AttachmentResponse Attachment { get; set; }
        public DateTime ModifiedAt { get; set; }
    }
}
