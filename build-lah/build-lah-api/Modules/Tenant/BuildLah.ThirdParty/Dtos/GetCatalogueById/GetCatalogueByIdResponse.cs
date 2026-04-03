using BuildLah.Attachment.Dtos;

namespace BuildLah.ThirdParty.Dtos.GetCatalogueById
{
    public class GetCatalogueByIdResponse
    {
        public Guid Id { get; set; }
        public Guid VendorSupplierId { get; set; }
        public string Name { get; set; }
        public AttachmentResponse Attachment { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ModifiedAt { get; set; }
    }
}
