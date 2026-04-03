namespace BuildLah.ThirdParty.Dtos.CreateVendorFeedback
{
    public class CreateVendorFeedbackRequest
    {
        public Guid VendorSupplierId { get; set; }
        public string Comment { get; set; }
    }
}
