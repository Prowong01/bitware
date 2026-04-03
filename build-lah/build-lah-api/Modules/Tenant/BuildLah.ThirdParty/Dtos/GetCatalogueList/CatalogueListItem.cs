using BuildLah.Attachment.Dtos;

namespace BuildLah.ThirdParty.Dtos.GetCatalogueList
{
    public class CatalogueListItem
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public AttachmentResponse Attachment { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
