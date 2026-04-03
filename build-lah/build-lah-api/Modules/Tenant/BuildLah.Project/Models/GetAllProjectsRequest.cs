namespace BuildLah.Project.Models
{
    public class GetAllProjectsRequest
    {
        public bool? CanCreateInvoice { get; set; }
        public bool? CanCreatePayment { get; set; }
    }
}
