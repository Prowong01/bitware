namespace BuildLah.ThirdParty.Dtos.GetVendorFeedbackList
{
    public class VendorFeedbackListItem
    {
        public Guid Id { get; set; }
        public string Comment { get; set; }
        public string AuthorName { get; set; }
        public string? AuthorProfileImageUrl { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
