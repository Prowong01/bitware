namespace BuildLah.ThirdParty.Dtos.CreateVendorFeedback
{
    public class CreateVendorFeedbackResponse
    {
        public Guid Id { get; set; }
        public Guid VendorSupplierId { get; set; }
        public string Comment { get; set; }
        public Guid CreatedBy { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
