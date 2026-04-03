namespace BuildLah.ThirdParty.Dtos.UpdateVendorFeedback
{
    public class UpdateVendorFeedbackResponse
    {
        public Guid Id { get; set; }
        public Guid VendorSupplierId { get; set; }
        public string Comment { get; set; }
        public Guid CreatedBy { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime ModifiedAt { get; set; }
    }
}
